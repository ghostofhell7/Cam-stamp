package id.camstamp.render

import android.graphics.*
import android.text.*
import android.text.style.BackgroundColorSpan
import id.camstamp.data.*
import id.camstamp.location.Geo
import java.text.SimpleDateFormat
import java.util.*

object StampRenderer {
    fun lines(r: StampRecord, c: StampConfig, heading: Float?): List<String> {
        fun on(f: Field) = f in c.visible
        val out = mutableListOf<String>()
        fun fmt(p: String) = runCatching {
            SimpleDateFormat(p, Locale.getDefault())
                .apply { timeZone = TimeZone.getTimeZone(r.zoneId) }.format(Date(r.takenAt))
        }.getOrDefault("")
        out += r.name
        val time = (if (on(Field.CLOCK_24H)) "HH:mm" else "hh:mm") +
            (if (on(Field.SECONDS)) ":ss" else "") + (if (on(Field.CLOCK_24H)) "" else " a")
        out += listOfNotNull(
            if (on(Field.DATE)) fmt(c.dateFormat) else null,
            if (on(Field.TIME)) fmt(time) else null,
            c.timeZoneFormat.takeIf { it.isNotEmpty() }?.let { fmt(it) }
        ).joinToString(" ")
        val lat = r.latitude
        val lng = r.longitude
        if (lat != null && lng != null && on(Field.COORDINATES)) out += Geo.format(lat, lng, c.coordFormat)
        if (on(Field.PLUS_CODE)) out += r.plusCode
        if (on(Field.ADDRESS)) out += r.address
        if (on(Field.ALTITUDE)) r.altitudeM?.let { out += "Alt: ${it.toInt()} m" }
        if (on(Field.SPEED)) r.speedMps?.let { out += "Speed: ${(it * 3.6f).toInt()} km/h" }
        if (on(Field.COMPASS)) heading?.let { out += "Arah: ${it.toInt()}°" }
        if (on(Field.ACCURACY)) r.accuracyM?.let { out += "GPS ±${it.toInt()} m" }
        if (on(Field.CUSTOM)) out += r.customText
        if (on(Field.TAG) && r.tag.isNotEmpty()) out += "#${r.tag}"
        // Penanda edit manual selalu tampil
        if (r.locationSource == LocationSource.MANUAL) out += "Lokasi: Manual Edit"
        if (r.timeEdited) out += "Waktu: diedit"
        return out.filter { it.isNotBlank() }
    }

    private fun alpha(color: Long, a: Float): Int {
        val v = color.toInt()
        return Color.argb((a * 255).toInt(), Color.red(v), Color.green(v), Color.blue(v))
    }

    fun render(photo: Bitmap, r: StampRecord, c: StampConfig, map: Bitmap? = null,
               logo: Bitmap? = null, heading: Float? = null): Bitmap {
        val out = photo.copy(Bitmap.Config.ARGB_8888, true)
        val cv = Canvas(out)
        val base = minOf(out.width, out.height).toFloat()
        val margin = if (c.style == StampStyle.LIST) 0f else base * c.margin
        val pad = base * 0.02f
        val mapSize = if (map != null && Field.MAP in c.visible) base * 0.25f else 0f
        val mapSpace = if (mapSize > 0) mapSize + pad else 0f
        val paint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = alpha(c.textColor, c.textOpacity)
            textSize = base * c.fontSize
            typeface = Typeface.create(c.font, Typeface.NORMAL)
            if (c.style == StampStyle.OVERLAY) setShadowLayer(textSize / 8, 1f, 1f, Color.BLACK)
        }
        val text = SpannableString(lines(r, c, heading).joinToString("\n"))
        if (c.textBgColor ushr 24 != 0L) text.setSpan(
            BackgroundColorSpan(c.textBgColor.toInt()), 0, text.length, 0)
        val width = (out.width - 2 * margin - 2 * pad - mapSpace).toInt().coerceAtLeast(1)
        val layout = StaticLayout.Builder.obtain(text, 0, text.length, paint, width).build()
        val h = maxOf(layout.height.toFloat(), mapSize) + 2 * pad
        val box = RectF(margin, out.height - margin - h, out.width - margin, out.height - margin)
        if (c.style != StampStyle.OVERLAY) {
            val radius = if (c.style == StampStyle.CARD) pad else 0f
            cv.drawRoundRect(box, radius, radius, Paint().apply { color = alpha(c.bgColor, c.bgOpacity) })
        }
        if (map != null && mapSize > 0) cv.drawBitmap(map, null,
            RectF(box.left + pad, box.top + pad, box.left + pad + mapSize, box.top + pad + mapSize), null)
        cv.save()
        cv.translate(box.left + pad + mapSpace, box.top + pad)
        layout.draw(cv)
        cv.restore()
        if (logo != null && Field.LOGO in c.visible) {
            val w = base * 0.15f * c.logoScale
            val lh = w * logo.height / logo.width
            cv.drawBitmap(logo, null, RectF(out.width - w - pad, pad, out.width - pad, pad + lh), null)
        }
        return out
    }
}
