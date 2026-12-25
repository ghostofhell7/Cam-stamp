package id.camstamp.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import id.camstamp.data.*
import kotlinx.coroutines.launch
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

@Composable
fun Presets(config: StampConfig, onApply: (StampConfig) -> Unit) {
    val context = LocalContext.current
    val dao = remember { AppDb.get(context).catalog() }
    val presets by remember { dao.presets() }.collectAsState(emptyList())
    val scope = rememberCoroutineScope()
    var name by remember { mutableStateOf("") }
    Text("Preset")
    presets.forEach { p ->
        Row {
            TextButton({
                runCatching { Json.decodeFromString<StampConfig>(p.configJson) }.onSuccess(onApply)
            }, Modifier.weight(1f)) { Text("Pakai: ${p.name}") }
            TextButton({ scope.launch { dao.deletePreset(p) } }) { Text("Hapus") }
        }
    }
    OutlinedTextField(name, { name = it }, Modifier.fillMaxWidth(),
        label = { Text("Nama preset, mis. Kunjungan Toko") })
    Button(enabled = name.isNotBlank(), onClick = {
        val clean = name.trim()
        val id = presets.firstOrNull { it.name == clean }?.id ?: 0
        scope.launch { dao.savePreset(Preset(id, clean, Json.encodeToString(config))) }
        name = ""
    }) { Text("Simpan preset") }
}
