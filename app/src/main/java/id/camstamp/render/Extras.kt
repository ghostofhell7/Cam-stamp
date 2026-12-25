package id.camstamp.render

import android.content.Context
import android.graphics.*
import id.camstamp.data.*
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import kotlin.math.*

object Extras {
    /** Harus dipanggil di luar main thread. */
    fun render(c: Context, photo: Bitmap, r: StampRecord, config: StampConfig, heading: Float? = null): Bitmap {
        val lat = r.latitude
        val lng = r.longitude
        val map = if (Field.MAP in config.visible && lat != null && lng != null)
            runCatching { staticMap(c, lat, lng) }.getOrNull() else null
        val logo = config.logoUri?.let { BitmapFactory.decodeFile(it) }
        return StampRenderer.render(photo, r, config, map, logo, heading)
    }

    private fun tile(c: Context, z: Int, x: Int, y: Int): Bitmap {
        val file = File(c.cacheDir, "tile_${z}_${x}_$y.png")
        if (!file.exists()) {
            val http = URL("https://tile.openstreetmap.org/$z/$x/$y.png").openConnection() as HttpURLConnection
            http.setRequestProperty("User-Agent", "CamStamp/0.4 (${c.packageName})")
            http.connectTimeout = 5000
            http.readTimeout = 5000
            try {
                val bytes = http.inputStream.use { it.readBytes() }
                file.writeBytes(bytes)
            } finally { http.disconnect() }
        }
        return requireNotNull(BitmapFactory.decodeFile(file.path))
    }

    private fun staticMap(c: Context, lat: Double, lng: Double): Bitmap {
        val z = 16
        val n = 1 shl z
        val rad = Math.toRadians(lat.coerceIn(-85.0, 85.0))
        val left = (lng + 180) / 360 * n * 256 - 128
        val top = (1 - ln(tan(rad) + 1 / cos(rad)) / PI) / 2 * n * 256 - 128
        val out = Bitmap.createBitmap(256, 256, Bitmap.Config.ARGB_8888)
        val cv = Canvas(out)
        for (tx in floor(left / 256).toInt()..floor((left + 255) / 256).toInt())
            for (ty in floor(top / 256).toInt()..floor((top + 255) / 256).toInt())
                cv.drawBitmap(tile(c, z, tx.mod(n), ty), (tx * 256 - left).toFloat(), (ty * 256 - top).toFloat(), null)
        val p = Paint(Paint.ANTI_ALIAS_FLAG)
        p.color = Color.RED
        cv.drawCircle(128f, 128f, 9f, p)
        p.color = Color.WHITE
        cv.drawRect(0f, 236f, 256f, 256f, p)
        p.color = Color.BLACK
        p.textSize = 14f
        cv.drawText("© OpenStreetMap contributors", 6f, 251f, p)
        return out
    }
}
