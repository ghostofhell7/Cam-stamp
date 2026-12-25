package id.camstamp.data

import kotlinx.serialization.Serializable

@Serializable enum class CoordFormat { DD, DMS, DDM }
@Serializable enum class MapType { NORMAL, SATELLITE, TERRAIN }
@Serializable enum class ImageExt { JPG, PNG, WEBP }
@Serializable enum class StampStyle { LIST, CARD, OVERLAY }
@Serializable enum class Field {
    LOGO, COMPASS, DATE, TIME, SECONDS, LOCAL_TIME, CLOCK_24H, COORDINATES,
    PLUS_CODE, ADDRESS, MAP, ALTITUDE, SPEED, CUSTOM, TAG, ACCURACY, RECORD_ID
}

@Serializable
data class StampConfig(
    val logoUri: String? = null,
    val logoScale: Float = 1f,
    val maxLongSide: Int? = 1920, // null = original
    val style: StampStyle = StampStyle.LIST,
    val margin: Float = 0.02f,
    val bgColor: Long = 0xFF000000,
    val bgOpacity: Float = 0.6f,
    val textColor: Long = 0xFFFFFFFF,
    val textOpacity: Float = 1f,
    val textBgColor: Long = 0x00000000,
    val fontSize: Float = 0.028f, // relatif lebar foto
    val font: String = "sans-serif",
    val dateFormat: String = "d MMM yyyy",
    val timeZoneFormat: String = "",
    val coordFormat: CoordFormat = CoordFormat.DD,
    val mapType: MapType = MapType.NORMAL,
    val extension: ImageExt = ImageExt.JPG,
    val visible: Set<Field> = setOf(Field.LOGO, Field.DATE, Field.TIME, Field.SECONDS,
        Field.CLOCK_24H, Field.ADDRESS, Field.MAP, Field.CUSTOM, Field.TAG)
)
