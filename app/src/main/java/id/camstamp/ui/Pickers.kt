package id.camstamp.ui

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import id.camstamp.data.StampConfig
import org.osmdroid.config.Configuration
import org.osmdroid.tileprovider.tilesource.TileSourceFactory
import org.osmdroid.util.GeoPoint
import org.osmdroid.views.MapView
import org.osmdroid.views.overlay.CopyrightOverlay
import java.io.File
import java.util.Locale

@Composable
fun MapPicker(lat: String, lng: String, onPick: (String, String) -> Unit) {
    var open by remember { mutableStateOf(false) }
    OutlinedButton({ open = true }, Modifier.fillMaxWidth()) { Text("Pilih titik di peta") }
    if (!open) return
    var map by remember { mutableStateOf<MapView?>(null) }
    Dialog({ open = false }, DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(Modifier.fillMaxSize()) {
            Column(Modifier.safeDrawingPadding()) {
                Box(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
                    AndroidView(modifier = Modifier.fillMaxSize(), onRelease = { it.onDetach() }, factory = { context ->
                        Configuration.getInstance().userAgentValue = context.packageName
                        MapView(context).apply {
                            setTileSource(TileSourceFactory.MAPNIK)
                            setMultiTouchControls(true)
                            val a = lat.toDoubleOrNull()
                            val b = lng.toDoubleOrNull()
                            controller.setZoom(if (a != null && b != null) 17.0 else 5.0)
                            controller.setCenter(GeoPoint(a ?: -2.5, b ?: 118.0))
                            overlays.add(CopyrightOverlay(context))
                            map = this
                        }
                    })
                    Text("✚", style = MaterialTheme.typography.headlineLarge, color = androidx.compose.ui.graphics.Color.Red)
                }
                Button(modifier = Modifier.fillMaxWidth().padding(8.dp), onClick = {
                    map?.mapCenter?.let {
                        onPick(String.format(Locale.US, "%.6f", it.latitude), String.format(Locale.US, "%.6f", it.longitude))
                    }
                    open = false
                }) { Text("Pakai titik ini") }
            }
        }
    }
}

@Composable
fun LogoPicker(config: StampConfig, onChange: (StampConfig) -> Unit) {
    val context = LocalContext.current
    val pick = rememberLauncherForActivityResult(PickVisualMedia()) { uri: Uri? ->
        if (uri != null) runCatching {
            val file = File(context.filesDir, "logo_${System.currentTimeMillis()}")
            requireNotNull(context.contentResolver.openInputStream(uri)).use { i -> file.outputStream().use { i.copyTo(it) } }
            onChange(config.copy(logoUri = file.path))
        }
    }
    Row {
        TextButton({ pick.launch(PickVisualMediaRequest(PickVisualMedia.ImageOnly)) }) {
            Text(if (config.logoUri == null) "Pilih logo" else "Ganti logo")
        }
        if (config.logoUri != null) TextButton({ onChange(config.copy(logoUri = null)) }) { Text("Hapus") }
    }
    Text("Ukuran logo")
    Slider(config.logoScale, { onChange(config.copy(logoScale = it)) }, valueRange = 0.5f..2.5f)
}
