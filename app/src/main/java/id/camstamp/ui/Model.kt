package id.camstamp.ui

import android.app.Application
import android.content.Context
import android.content.Intent
import android.media.ExifInterface
import android.net.Uri
import androidx.core.content.FileProvider
import androidx.lifecycle.AndroidViewModel
import id.camstamp.camera.Photos
import id.camstamp.data.*
import id.camstamp.location.Geo
import id.camstamp.render.Extras
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.io.File
import java.text.SimpleDateFormat
import java.util.*
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream

object Store {
    private fun p(c: Context) = c.getSharedPreferences("settings", Context.MODE_PRIVATE)
    fun config(c: Context): StampConfig = p(c).getString("config", null)
        ?.let { runCatching { Json.decodeFromString<StampConfig>(it) }.getOrNull() }
        ?: StampConfig().let { it.copy(visible = it.visible + Field.COORDINATES + Field.ACCURACY) }
    fun save(c: Context, v: StampConfig) = p(c).edit().putString("config", Json.encodeToString(v)).apply()
    fun keepOriginal(c: Context) = p(c).getBoolean("keepOriginal", false)
    fun setKeepOriginal(c: Context, v: Boolean) = p(c).edit().putBoolean("keepOriginal", v).apply()
    fun prefix(c: Context) = p(c).getString("prefix", "CamStamp") ?: "CamStamp"
    fun setPrefix(c: Context, v: String) = p(c).edit().putString("prefix", v).apply()
}

data class Form(
    val base: StampRecord, val name: String, val time: String, val lat: String, val lng: String,
    val alt: String, val speed: String, val custom: String, val tag: String
)

private fun formatter(zone: String) = SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US)
    .apply { timeZone = TimeZone.getTimeZone(zone); isLenient = false }

fun StampRecord.toForm() = Form(this, name, formatter(zoneId).format(Date(takenAt)),
    latitude?.toString() ?: "", longitude?.toString() ?: "", altitudeM?.toString() ?: "",
    speedMps?.let { (it * 3.6f).toString() } ?: "", customText, tag)

class MainViewModel(app: Application) : AndroidViewModel(app) {
    val dao = AppDb.get(app).stamps()

    suspend fun import(uri: Uri): Form = withContext(Dispatchers.IO) {
        val c = getApplication<Application>()
        val now = System.currentTimeMillis()
        val file = File(c.filesDir, "orig_$now.jpg")
        requireNotNull(c.contentResolver.openInputStream(uri)).use { i -> file.outputStream().use { i.copyTo(it) } }
        val exif = ExifInterface(file.path)
        val zone = TimeZone.getDefault().id
        val taken = exif.getAttribute(ExifInterface.TAG_DATETIME)?.let {
            runCatching { SimpleDateFormat("yyyy:MM:dd HH:mm:ss", Locale.US).parse(it)?.time }.getOrNull()
        }
        val ll = FloatArray(2)
        val has = exif.getLatLong(ll)
        StampRecord(originalPath = file.path, name = "Foto $now", takenAt = taken ?: now, zoneId = zone,
            timeEdited = taken == null, // waktu bukan dari foto
            latitude = if (has) ll[0].toDouble() else null, longitude = if (has) ll[1].toDouble() else null,
            accuracyM = null, locationSource = if (has) LocationSource.EXIF else LocationSource.MANUAL,
            altitudeM = null, speedMps = null, configJson = "").toForm()
    }

    suspend fun save(f: Form) = withContext(Dispatchers.IO) {
        val c = getApplication<Application>()
        val old = f.base
        val initial = old.toForm()
        val lat = f.lat.trim().toDoubleOrNull()
        val lng = f.lng.trim().toDoubleOrNull()
        require((f.lat.isBlank() && f.lng.isBlank()) ||
            (lat != null && lng != null && lat in -90.0..90.0 && lng in -180.0..180.0)) { "Koordinat tidak valid" }
        val moved = f.lat != initial.lat || f.lng != initial.lng
        val retimed = f.time != initial.time
        val config = Store.config(c)
        val r = old.copy(
            name = f.name, takenAt = if (retimed) requireNotNull(formatter(old.zoneId).parse(f.time)).time else old.takenAt,
            timeEdited = old.timeEdited || retimed, latitude = lat, longitude = lng,
            accuracyM = if (moved) null else old.accuracyM,
            locationSource = if (moved) LocationSource.MANUAL else old.locationSource,
            altitudeM = f.alt.toDoubleOrNull(), speedMps = f.speed.toFloatOrNull()?.div(3.6f),
            address = if (!moved && old.address.isNotEmpty()) old.address
                else if (lat != null && lng != null) Geo.address(c, lat, lng) else "",
            plusCode = if (lat != null && lng != null) Geo.plusCode(lat, lng) else "",
            customText = f.custom, tag = f.tag.trim(), configJson = Json.encodeToString(config),
            updatedAt = System.currentTimeMillis())
        val image = Extras.render(c, Photos.decode(File(r.originalPath), config.maxLongSide), r, config)
        val bytes = Photos.encode(image, config.extension)
        val uri = Photos.publish(c, bytes, Store.prefix(c) + "_" + r.updatedAt, config.extension)
        dao.save(r.copy(renderedUri = uri, hash = r.computeHash(bytes)))
    }

    suspend fun export(list: List<StampRecord>): Intent = withContext(Dispatchers.IO) {
        val c = getApplication<Application>()
        val zip = File(c.cacheDir, "laporan_${System.currentTimeMillis()}.zip")
        fun q(v: Any?): String {
            var s = v?.toString() ?: ""
            if (v is String && s.firstOrNull() in listOf('=', '+', '-', '@')) s = "'$s"
            return "\"" + s.replace("\"", "\"\"") + "\""
        }
        ZipOutputStream(zip.outputStream()).use { z ->
            val csv = StringBuilder("id,nama,waktu,waktu_diedit,lat,lng,sumber_lokasi,alamat,tag,foto,hash\n")
            list.forEach { r ->
                var photo = ""
                runCatching {
                    r.renderedUri?.let { u ->
                        c.contentResolver.openInputStream(Uri.parse(u))?.use { input ->
                            val ext = c.contentResolver.getType(Uri.parse(u))?.substringAfter('/') ?: "jpg"
                            photo = "foto_${r.id}.$ext"
                            z.putNextEntry(ZipEntry(photo)); input.copyTo(z); z.closeEntry()
                        }
                    }
                }
                csv.append(listOf(r.id, r.name, r.toForm().time, r.timeEdited, r.latitude, r.longitude,
                    r.locationSource.name, r.address, r.tag, photo, r.hash).joinToString(",") { q(it) }).append('\n')
            }
            z.putNextEntry(ZipEntry("rekap.csv")); z.write(csv.toString().toByteArray()); z.closeEntry()
        }
        val uri = FileProvider.getUriForFile(c, "${c.packageName}.files", zip)
        Intent.createChooser(Intent(Intent.ACTION_SEND).setType("application/zip")
            .putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), "Bagikan laporan")
    }
}
