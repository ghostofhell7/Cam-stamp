package id.camstamp.location

import android.annotation.SuppressLint
import android.content.Context
import android.hardware.*
import android.location.Geocoder
import android.location.Location
import android.os.Looper
import com.google.android.gms.location.*
import com.google.openlocationcode.OpenLocationCode
import id.camstamp.data.CoordFormat
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.util.Locale
import kotlin.math.abs

class LocationTracker(context: Context) {
    private val client = LocationServices.getFusedLocationProviderClient(context)
    private var listener: LocationListener? = null

    @SuppressLint("MissingPermission")
    fun start(onFix: (Location) -> Unit) {
        stop()
        val l = LocationListener { onFix(it) }
        listener = l
        val req = LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, 2000L).build()
        client.requestLocationUpdates(req, l, Looper.getMainLooper())
    }
    fun stop() { listener?.let { client.removeLocationUpdates(it) }; listener = null }
}

class Compass(context: Context, private val onHeading: (Float) -> Unit) : SensorEventListener {
    private val sm = context.getSystemService(Context.SENSOR_SERVICE) as SensorManager
    fun start() {
        sm.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR)?.let {
            sm.registerListener(this, it, SensorManager.SENSOR_DELAY_UI)
        }
    }
    fun stop() = sm.unregisterListener(this)
    override fun onSensorChanged(e: SensorEvent) {
        val r = FloatArray(9)
        SensorManager.getRotationMatrixFromVector(r, e.values)
        val o = SensorManager.getOrientation(r, FloatArray(3))
        onHeading(((Math.toDegrees(o[0].toDouble()) + 360) % 360).toFloat())
    }
    override fun onAccuracyChanged(s: Sensor?, a: Int) = Unit
}

object Geo {
    fun plusCode(lat: Double, lng: Double): String = OpenLocationCode.encode(lat, lng)

    /** Alamat dengan cache lokal (~11 m) agar tetap ada saat offline. */
    @Suppress("DEPRECATION")
    suspend fun address(c: Context, lat: Double, lng: Double): String = withContext(Dispatchers.IO) {
        val cache = c.getSharedPreferences("geocache", Context.MODE_PRIVATE)
        val key = String.format(Locale.US, "%.4f,%.4f", lat, lng)
        cache.getString(key, null) ?: runCatching {
            Geocoder(c, Locale.getDefault()).getFromLocation(lat, lng, 1)
                ?.firstOrNull()?.getAddressLine(0)
        }.getOrNull()?.also { cache.edit().putString(key, it).apply() } ?: ""
    }

    fun format(lat: Double, lng: Double, f: CoordFormat): String {
        fun one(v: Double, pos: String, neg: String): String {
            val a = abs(v)
            val h = if (v >= 0) pos else neg
            return when (f) {
                CoordFormat.DD -> String.format(Locale.US, "%.6f°%s", a, h)
                CoordFormat.DDM -> {
                    val t = Math.round(a * 60 * 10000) / 10000.0
                    String.format(Locale.US, "%d°%.4f'%s", (t / 60).toInt(), t % 60, h)
                }
                CoordFormat.DMS -> {
                    val t = Math.round(a * 3600 * 10) / 10.0
                    String.format(Locale.US, "%d°%d'%.1f\"%s", (t / 3600).toInt(), ((t % 3600) / 60).toInt(), t % 60, h)
                }
            }
        }
        return one(lat, "N", "S") + ", " + one(lng, "E", "W")
    }
}
