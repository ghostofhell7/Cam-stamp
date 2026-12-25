package id.camstamp.ui

import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.location.Location
import android.net.Uri
import androidx.compose.foundation.Image
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import id.camstamp.data.*
import id.camstamp.location.Geo
import id.camstamp.render.Extras
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import java.util.TimeZone

/** Stamp live di atas preview, memakai renderer yang sama dengan hasil foto. */
@Composable
fun LiveStamp(config: StampConfig, fix: Location?, heading: Float?) {
    val context = LocalContext.current
    var size by remember { mutableStateOf(IntSize.Zero) }
    var overlay by remember { mutableStateOf<Bitmap?>(null) }
    val location by rememberUpdatedState(fix)
    val direction by rememberUpdatedState(heading)
    LaunchedEffect(size, config) {
        if (size.width < 2 || size.height < 2) return@LaunchedEffect
        while (true) {
            val loc = location
            val record = StampRecord(
                originalPath = "", name = "Preview", takenAt = System.currentTimeMillis(),
                zoneId = TimeZone.getDefault().id,
                latitude = loc?.latitude, longitude = loc?.longitude, accuracyM = loc?.accuracy,
                locationSource = LocationSource.GPS,
                altitudeM = loc?.takeIf { it.hasAltitude() }?.altitude,
                speedMps = loc?.takeIf { it.hasSpeed() }?.speed,
                address = loc?.let { Geo.address(context, it.latitude, it.longitude) } ?: "",
                plusCode = loc?.let { Geo.plusCode(it.latitude, it.longitude) } ?: "",
                configJson = "")
            overlay = withContext(Dispatchers.IO) {
                val empty = Bitmap.createBitmap(size.width / 2, size.height / 2, Bitmap.Config.ARGB_8888)
                Extras.render(context, empty, record, config, direction)
            }
            delay(1000)
        }
    }
    Box(Modifier.fillMaxSize().onSizeChanged { size = it }) {
        overlay?.let { Image(it.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.FillBounds) }
    }
}

@Composable
fun QuickToggles(config: StampConfig, onChange: (StampConfig) -> Unit) {
    Row(Modifier.horizontalScroll(rememberScrollState()).padding(horizontal = 8.dp)) {
        listOf("Peta" to Field.MAP, "Alamat" to Field.ADDRESS, "Koordinat" to Field.COORDINATES,
            "Plus Code" to Field.PLUS_CODE, "Akurasi" to Field.ACCURACY, "Kompas" to Field.COMPASS,
            "Altitude" to Field.ALTITUDE, "Logo" to Field.LOGO).forEach { (label, f) ->
            val on = f in config.visible
            FilterChip(on, { onChange(config.copy(visible = if (on) config.visible - f else config.visible + f)) },
                { Text(label) }, Modifier.padding(end = 6.dp))
        }
        AssistChip({
            val next = StampStyle.entries[(config.style.ordinal + 1) % StampStyle.entries.size]
            onChange(config.copy(style = next))
        }, { Text("Style: ${config.style}") })
    }
}

@Composable
fun ResultPreview(uri: String, onClose: () -> Unit) {
    val context = LocalContext.current
    val image by produceState<Bitmap?>(null, uri) {
        value = withContext(Dispatchers.IO) {
            runCatching {
                context.contentResolver.openInputStream(Uri.parse(uri))?.use { BitmapFactory.decodeStream(it) }
            }.getOrNull()
        }
    }
    Dialog(onClose, DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(Modifier.fillMaxSize()) {
            Column(Modifier.safeDrawingPadding().padding(8.dp)) {
                Box(Modifier.weight(1f).fillMaxWidth()) {
                    image?.let { Image(it.asImageBitmap(), "Hasil foto", Modifier.fillMaxSize(), contentScale = ContentScale.Fit) }
                }
                Row {
                    OutlinedButton({
                        val send = Intent(Intent.ACTION_SEND).setType("image/*")
                            .putExtra(Intent.EXTRA_STREAM, Uri.parse(uri))
                            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                        context.startActivity(Intent.createChooser(send, "Bagikan foto"))
                    }, Modifier.weight(1f).padding(end = 8.dp)) { Text("Bagikan") }
                    Button(onClose, Modifier.weight(1f)) { Text("Foto lagi") }
                }
            }
        }
    }
}
