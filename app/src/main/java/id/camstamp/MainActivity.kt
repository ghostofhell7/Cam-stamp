package id.camstamp

import android.Manifest
import android.annotation.SuppressLint
import android.location.Location
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.camera.core.ImageCapture
import androidx.camera.core.ImageCaptureException
import androidx.camera.view.LifecycleCameraController
import androidx.camera.view.PreviewView
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.lifecycle.lifecycleScope
import id.camstamp.camera.Photos
import id.camstamp.data.*
import id.camstamp.location.*
import id.camstamp.render.StampRenderer
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.io.File
import java.util.TimeZone

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme(if (isSystemInDarkTheme()) darkColorScheme() else lightColorScheme()) {
                Surface(Modifier.fillMaxSize()) { TestCamera() }
            }
        }
    }

    @SuppressLint("MissingPermission")
    @Composable
    private fun TestCamera() {
        val context = LocalContext.current
        val perms = buildList {
            add(Manifest.permission.CAMERA)
            add(Manifest.permission.ACCESS_FINE_LOCATION)
            add(Manifest.permission.ACCESS_COARSE_LOCATION)
            if (Build.VERSION.SDK_INT < 29) add(Manifest.permission.WRITE_EXTERNAL_STORAGE)
        }.toTypedArray()
        var granted by remember { mutableStateOf(false) }
        var fix by remember { mutableStateOf<Location?>(null) }
        var status by remember { mutableStateOf("Menunggu GPS...") }
        val ask = rememberLauncherForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { res ->
            granted = res[Manifest.permission.CAMERA] == true
            if (!granted) status = "Izin kamera ditolak"
        }
        LaunchedEffect(Unit) { ask.launch(perms) }
        if (!granted) {
            Column(Modifier.safeDrawingPadding().padding(16.dp)) {
                Text(status)
                Button(onClick = { ask.launch(perms) }) { Text("Beri izin") }
            }
            return
        }
        val camera = remember { LifecycleCameraController(context) }
        var heading by remember { mutableStateOf<Float?>(null) }
        DisposableEffect(Unit) {
            val tracker = LocationTracker(context)
            val compass = Compass(context) { heading = it }
            tracker.start { fix = it; status = "GPS ±${it.accuracy.toInt()} m" }
            compass.start()
            camera.bindToLifecycle(this@MainActivity)
            onDispose { tracker.stop(); compass.stop(); camera.unbind() }
        }
        Column(Modifier.fillMaxSize().safeDrawingPadding()) {
            AndroidView(factory = { PreviewView(it).apply { controller = camera } },
                modifier = Modifier.weight(1f).fillMaxWidth())
            Text(status, Modifier.padding(8.dp))
            Button(modifier = Modifier.fillMaxWidth().padding(8.dp), onClick = {
                val now = System.currentTimeMillis()
                val loc = fix
                val dir = heading
                val file = File(filesDir, "orig_$now.jpg")
                status = "Memotret..."
                camera.takePicture(ImageCapture.OutputFileOptions.Builder(file).build(),
                    ContextCompat.getMainExecutor(context), object : ImageCapture.OnImageSavedCallback {
                        override fun onImageSaved(r: ImageCapture.OutputFileResults) {
                            lifecycleScope.launch {
                                status = runCatching { save(file, now, loc, dir) }
                                    .fold({ "Tersimpan di galeri" }, { "Gagal: ${it.message}" })
                            }
                        }
                        override fun onError(e: ImageCaptureException) { status = "Gagal: ${e.message}" }
                    })
            }) { Text("Ambil foto") }
        }
    }

    private suspend fun save(file: File, now: Long, loc: Location?, heading: Float?) {
        val config = StampConfig().let { it.copy(visible = it.visible + Field.COORDINATES + Field.ACCURACY) }
        val record = StampRecord(
            originalPath = file.path, name = "Foto $now", takenAt = now,
            zoneId = TimeZone.getDefault().id,
            latitude = loc?.latitude, longitude = loc?.longitude, accuracyM = loc?.accuracy,
            locationSource = LocationSource.GPS,
            altitudeM = loc?.takeIf { it.hasAltitude() }?.altitude,
            speedMps = loc?.takeIf { it.hasSpeed() }?.speed,
            address = loc?.let { Geo.address(this, it.latitude, it.longitude) } ?: "",
            plusCode = loc?.let { Geo.plusCode(it.latitude, it.longitude) } ?: "",
            configJson = Json.encodeToString(config)
        )
        withContext(Dispatchers.IO) {
            val image = StampRenderer.render(Photos.decode(file, config.maxLongSide), record, config, heading = heading)
            val bytes = Photos.encode(image, config.extension)
            val uri = Photos.publish(this@MainActivity, bytes, "CamStamp_$now", config.extension)
            AppDb.get(this@MainActivity).stamps().save(record.copy(renderedUri = uri, hash = record.computeHash(bytes)))
        }
    }
}
