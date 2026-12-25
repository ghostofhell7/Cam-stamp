package id.camstamp

import android.Manifest
import android.annotation.SuppressLint
import android.location.Location
import android.os.Build
import android.os.Bundle
import androidx.camera.core.CameraSelector
import androidx.compose.foundation.Canvas
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import kotlinx.coroutines.delay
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
import id.camstamp.render.Extras
import id.camstamp.ui.*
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
                Surface(Modifier.fillMaxSize()) { App { TestCamera() } }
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
        val scope = rememberCoroutineScope()
        var busy by remember { mutableStateOf(false) }
        var grid by remember { mutableStateOf(false) }
        var timer by remember { mutableIntStateOf(0) }
        var config by remember { mutableStateOf(Store.config(context)) }
        var preview by remember { mutableStateOf<String?>(null) }
        preview?.let { ResultPreview(it) { preview = null } }
        DisposableEffect(Unit) {
            val tracker = LocationTracker(context)
            val compass = Compass(context) { heading = it }
            tracker.start { fix = it; status = "GPS ±${it.accuracy.toInt()} m" }
            compass.start()
            camera.bindToLifecycle(this@MainActivity)
            onDispose { tracker.stop(); compass.stop(); camera.unbind() }
        }
        Column(Modifier.fillMaxSize().safeDrawingPadding()) {
            Box(Modifier.weight(1f).fillMaxWidth()) {
                AndroidView(factory = { PreviewView(it).apply { controller = camera } },
                    modifier = Modifier.fillMaxSize())
                LiveStamp(config, fix, heading)
                if (grid) Canvas(Modifier.fillMaxSize()) {
                    for (i in 1..2) {
                        val x = size.width * i / 3
                        val y = size.height * i / 3
                        drawLine(Color.White, Offset(x, 0f), Offset(x, size.height))
                        drawLine(Color.White, Offset(0f, y), Offset(size.width, y))
                    }
                }
            }
            Row {
                TextButton({ grid = !grid }) { Text(if (grid) "Grid: on" else "Grid: off") }
                TextButton({ timer = when (timer) { 0 -> 3; 3 -> 10; else -> 0 } }) { Text("Timer: ${timer}s") }
                TextButton(enabled = !busy, onClick = {
                    val next = if (camera.cameraSelector == CameraSelector.DEFAULT_BACK_CAMERA)
                        CameraSelector.DEFAULT_FRONT_CAMERA else CameraSelector.DEFAULT_BACK_CAMERA
                    if (camera.initializationFuture.isDone && camera.hasCamera(next)) camera.cameraSelector = next
                }) { Text("Ganti kamera") }
            }
            QuickToggles(config) { config = it; Store.save(context, it) }
            Text(status, Modifier.padding(8.dp))
            Button(modifier = Modifier.fillMaxWidth().padding(8.dp), enabled = !busy, onClick = { scope.launch {
                busy = true
                for (i in timer downTo 1) { status = "$i..."; delay(1000) }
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
                                    .fold({ preview = it; "Tersimpan di galeri" }, { "Gagal: ${it.message}" })
                                busy = false
                            }
                        }
                        override fun onError(e: ImageCaptureException) { status = "Gagal: ${e.message}"; busy = false }
                    })
            } }) { Text("Ambil foto") }
        }
    }

    private suspend fun save(file: File, now: Long, loc: Location?, heading: Float?): String {
        val config = Store.config(this)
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
        return withContext(Dispatchers.IO) {
            val image = Extras.render(this@MainActivity, Photos.decode(file, config.maxLongSide), record, config, heading = heading)
            val bytes = Photos.encode(image, config.extension)
            if (Store.keepOriginal(this@MainActivity))
                Photos.publish(this@MainActivity, file.readBytes(), "Asli_$now", ImageExt.JPG)
            val uri = Photos.publish(this@MainActivity, bytes, Store.prefix(this@MainActivity) + "_" + now, config.extension)
            AppDb.get(this@MainActivity).stamps().save(record.copy(renderedUri = uri, hash = record.computeHash(bytes)))
            uri
        }
    }
}
