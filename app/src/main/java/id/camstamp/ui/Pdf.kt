package id.camstamp.ui

import android.content.Context
import android.content.Intent
import android.graphics.*
import android.graphics.pdf.PdfDocument
import android.net.Uri
import android.text.StaticLayout
import android.text.TextPaint
import androidx.core.content.FileProvider
import id.camstamp.data.StampRecord
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File

/** Rekap A4, empat foto per halaman. */
suspend fun exportPdf(c: Context, list: List<StampRecord>): Intent = withContext(Dispatchers.IO) {
    val pdf = PdfDocument()
    val file = File(c.cacheDir, "laporan_${System.currentTimeMillis()}.pdf")
    val paint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply { textSize = 10f; color = Color.BLACK }
    try {
        list.chunked(4).forEachIndexed { n, group ->
            val page = pdf.startPage(PdfDocument.PageInfo.Builder(595, 842, n + 1).create())
            val cv = page.canvas
            group.forEachIndexed { i, r ->
                val top = 24f + i * 200f
                runCatching {
                    c.contentResolver.openInputStream(Uri.parse(r.renderedUri))?.use { input ->
                        BitmapFactory.decodeStream(input, null, BitmapFactory.Options().apply { inSampleSize = 2 })
                    }?.let { b ->
                        val s = minOf(240f / b.width, 188f / b.height)
                        cv.drawBitmap(b, null, RectF(24f, top, 24f + b.width * s, top + b.height * s), null)
                        b.recycle()
                    }
                }
                val text = listOf(r.name, r.toForm().time, "${r.latitude ?: "-"}, ${r.longitude ?: "-"}",
                    "Sumber lokasi: ${r.locationSource.name}" + if (r.timeEdited) " (waktu diedit)" else "",
                    r.address, if (r.tag.isEmpty()) "" else "#${r.tag}", r.customText)
                    .filter { it.isNotBlank() }.joinToString("\n")
                cv.save()
                cv.translate(280f, top)
                cv.clipRect(0f, 0f, 291f, 188f)
                StaticLayout.Builder.obtain(text, 0, text.length, paint, 291).build().draw(cv)
                cv.restore()
            }
            pdf.finishPage(page)
        }
        file.outputStream().use { pdf.writeTo(it) }
    } finally { pdf.close() }
    val uri = FileProvider.getUriForFile(c, "${c.packageName}.files", file)
    Intent.createChooser(Intent(Intent.ACTION_SEND).setType("application/pdf")
        .putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), "Bagikan PDF")
}
