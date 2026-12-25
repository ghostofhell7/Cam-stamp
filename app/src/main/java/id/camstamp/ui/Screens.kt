package id.camstamp.ui

import android.graphics.BitmapFactory
import android.net.Uri
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia
import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import id.camstamp.data.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.util.Calendar

@Composable
fun App(camera: @Composable () -> Unit) {
    val vm: MainViewModel = viewModel()
    val scope = rememberCoroutineScope()
    var tab by remember { mutableIntStateOf(0) }
    var form by remember { mutableStateOf<Form?>(null) }
    var shooting by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf("") }
    val pick = rememberLauncherForActivityResult(PickVisualMedia()) { uri ->
        if (uri != null) scope.launch {
            runCatching { vm.import(uri) }.onSuccess { form = it; tab = 2 }.onFailure { message = "Gagal: ${it.message}" }
        }
    }
    val gallery = { pick.launch(PickVisualMediaRequest(PickVisualMedia.ImageOnly)) }
    val edit = { r: StampRecord -> form = r.toForm(); tab = 2 }
    if (shooting) {
        BackHandler { shooting = false }
        camera()
        return
    }
    Scaffold(bottomBar = {
        NavigationBar {
            listOf("Home" to "🏠", "List" to "☰", "Add" to "➕", "Custom" to "🎨", "Setting" to "⚙").forEachIndexed { i, t ->
                NavigationBarItem(selected = tab == i, onClick = { tab = i; message = "" },
                    icon = { Text(t.second) }, label = { Text(t.first) })
            }
        }
    }) { pad ->
        Column(Modifier.padding(pad).fillMaxSize().padding(horizontal = 16.dp)) {
            if (message.isNotEmpty()) Text(message)
            when (tab) {
                0 -> {
                    val hour = Calendar.getInstance()[Calendar.HOUR_OF_DAY]
                    Text(if (hour < 11) "Selamat pagi" else if (hour < 15) "Selamat siang" else if (hour < 18) "Selamat sore" else "Selamat malam",
                        style = MaterialTheme.typography.headlineMedium)
                    Button({ shooting = true }, Modifier.fillMaxWidth()) { Text("Ambil dari kamera") }
                    OutlinedButton(gallery, Modifier.fillMaxWidth()) { Text("Pilih dari galeri") }
                    Row { Text("Terbaru", Modifier.weight(1f)); TextButton({ tab = 1 }) { Text("See All") } }
                    val recent by remember { vm.dao.recent() }.collectAsState(emptyList())
                    Grid(recent, edit)
                }
                1 -> {
                    var q by remember { mutableStateOf("") }
                    var sort by remember { mutableStateOf("DATE_DESC") }
                    val sorts = listOf("DATE_DESC", "DATE_ASC", "NAME", "TAG")
                    var tag by remember { mutableStateOf("Semua tag") }
                    var days by remember { mutableStateOf("Semua waktu") }
                    val all by remember { vm.dao.search() }.collectAsState(emptyList())
                    val list by remember(q, sort, tag, days) {
                        val from = Calendar.getInstance().apply {
                            set(Calendar.HOUR_OF_DAY, 0); set(Calendar.MINUTE, 0)
                            set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0)
                            add(Calendar.DATE, when (days) { "7 hari" -> -6; "30 hari" -> -29; else -> 0 })
                        }.timeInMillis
                        vm.dao.search(q = q, tag = tag.takeIf { it != "Semua tag" },
                            from = if (days == "Semua waktu") 0L else from, sort = sort)
                    }.collectAsState(emptyList())
                    val context = LocalContext.current
                    Input("Cari nama / alamat", q) { q = it }
                    Choice(listOf("Semua waktu", "Hari ini", "7 hari", "30 hari"), days) { days = it }
                    Choice(listOf("Semua tag") + all.map { it.tag }.filter { it.isNotEmpty() }.distinct(), tag) { tag = it }
                    Row {
                        TextButton({ sort = sorts[(sorts.indexOf(sort) + 1) % sorts.size] }) { Text("Sort by: $sort") }
                        TextButton({
                            scope.launch {
                                runCatching { context.startActivity(vm.export(list)) }.onFailure { message = "Gagal: ${it.message}" }
                            }
                        }, enabled = list.isNotEmpty()) { Text("ZIP+CSV") }
                        TextButton({
                            scope.launch {
                                runCatching { context.startActivity(exportPdf(context, list)) }.onFailure { message = "Gagal: ${it.message}" }
                            }
                        }, enabled = list.isNotEmpty()) { Text("PDF") }
                    }
                    Grid(list, edit)
                }
                2 -> form?.let { f ->
                    var busy by remember { mutableStateOf(false) }
                    Column(Modifier.verticalScroll(rememberScrollState())) {
                        TextButton(gallery) { Text("Ganti foto") }
                        Input("Name", f.name) { form = f.copy(name = it) }
                        Input("Date Time (yyyy-MM-dd HH:mm:ss)", f.time) { form = f.copy(time = it) }
                        Input("Latitude", f.lat) { form = f.copy(lat = it) }
                        Input("Longitude", f.lng) { form = f.copy(lng = it) }
                        MapPicker(f.lat, f.lng) { a, b -> form = f.copy(lat = a, lng = b) }
                        Input("Altitude (m)", f.alt) { form = f.copy(alt = it) }
                        Input("Speed (km/h)", f.speed) { form = f.copy(speed = it) }
                        Input("Custom Text", f.custom) { form = f.copy(custom = it) }
                        Input("Tag", f.tag) { form = f.copy(tag = it) }
                        Button(enabled = !busy, modifier = Modifier.fillMaxWidth(), onClick = {
                            busy = true
                            scope.launch {
                                runCatching { vm.save(f) }
                                    .onSuccess { form = null; tab = 1; message = "Tersimpan" }
                                    .onFailure { message = "Gagal: ${it.message}" }
                                busy = false
                            }
                        }) { Text("SAVE") }
                    }
                } ?: Button(gallery) { Text("Pilih foto") }
                3 -> Custom()
                else -> {
                    val context = LocalContext.current
                    var prefix by remember { mutableStateOf(Store.prefix(context)) }
                    Input("Prefix nama file", prefix) {
                        prefix = it.filter { ch -> ch.isLetterOrDigit() || ch == '_' || ch == '-' }
                        Store.setPrefix(context, prefix)
                    }
                    Text("Folder: DCIM/CamStamp (Android 10+)")
                    var keep by remember { mutableStateOf(Store.keepOriginal(context)) }
                    Row {
                        Text("Simpan foto asli dari kamera ke galeri", Modifier.weight(1f))
                        Switch(keep, { keep = it; Store.setKeepOriginal(context, it) })
                    }
                }
            }
        }
    }
}

@Composable
private fun Input(label: String, value: String, onChange: (String) -> Unit) =
    OutlinedTextField(value, onChange, Modifier.fillMaxWidth(), label = { Text(label) })

@Composable
private fun <T> Choice(options: List<T>, selected: T?, onPick: (T) -> Unit) =
    Row(Modifier.horizontalScroll(rememberScrollState())) {
        options.forEach { FilterChip(it == selected, { onPick(it) }, { Text(it.toString()) }, Modifier.padding(end = 8.dp)) }
    }

@Composable
private fun Custom() {
    val context = LocalContext.current
    var c by remember { mutableStateOf(Store.config(context)) }
    fun set(v: StampConfig) { c = v; Store.save(context, v) }
    Column(Modifier.verticalScroll(rememberScrollState())) {
        Presets(c) { set(it) }
        LogoPicker(c) { set(it) }
        val colors = listOf("Putih" to 0xFFFFFFFF, "Hitam" to 0xFF000000, "Kuning" to 0xFFFFEB3B, "Merah" to 0xFFD32F2F, "Biru" to 0xFF1565C0)
        Text("Warna teks"); Choice(colors.map { it.first }, colors.firstOrNull { it.second == c.textColor }?.first) { n -> set(c.copy(textColor = colors.first { it.first == n }.second)) }
        Text("Warna background"); Choice(colors.map { it.first }, colors.firstOrNull { it.second == c.bgColor }?.first) { n -> set(c.copy(bgColor = colors.first { it.first == n }.second)) }
        Text("Margin (style Card/Overlay)"); Slider(c.margin, { set(c.copy(margin = it)) }, valueRange = 0f..0.08f)
        Text("Style"); Choice(StampStyle.entries, c.style) { set(c.copy(style = it)) }
        Text("Koordinat"); Choice(CoordFormat.entries, c.coordFormat) { set(c.copy(coordFormat = it)) }
        Text("File"); Choice(ImageExt.entries, c.extension) { set(c.copy(extension = it)) }
        Text("Format tanggal"); Choice(listOf("d MMM yyyy", "dd/MM/yyyy", "yyyy-MM-dd"), c.dateFormat) { set(c.copy(dateFormat = it)) }
        Text("Ukuran font"); Slider(c.fontSize, { set(c.copy(fontSize = it)) }, valueRange = 0.018f..0.05f)
        Text("Opacity background"); Slider(c.bgOpacity, { set(c.copy(bgOpacity = it)) })
        // Compass di edit ulang menyusul
        (Field.entries - setOf(Field.COMPASS, Field.LOCAL_TIME, Field.RECORD_ID)).forEach { f ->
            Row {
                Text(f.name, Modifier.weight(1f))
                Switch(f in c.visible, { on -> set(c.copy(visible = if (on) c.visible + f else c.visible - f)) })
            }
        }
    }
}

@Composable
private fun Grid(items: List<StampRecord>, onClick: (StampRecord) -> Unit) =
    LazyVerticalGrid(GridCells.Fixed(2), horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp)) {
        items(items, key = { it.id }) { r ->
            val context = LocalContext.current
            val image by produceState<android.graphics.Bitmap?>(null, r.renderedUri) {
                value = withContext(Dispatchers.IO) {
                    runCatching {
                        context.contentResolver.openInputStream(Uri.parse(r.renderedUri))?.use {
                            BitmapFactory.decodeStream(it, null, BitmapFactory.Options().apply { inSampleSize = 4 })
                        }
                    }.getOrNull()
                }
            }
            Card(Modifier.clickable { onClick(r) }) {
                image?.let { Image(it.asImageBitmap(), r.name, Modifier.fillMaxWidth().aspectRatio(1f), contentScale = ContentScale.Crop) }
                Text(r.name, Modifier.padding(8.dp), maxLines = 1)
                Text(r.toForm().time.take(10), Modifier.padding(8.dp))
            }
        }
    }
