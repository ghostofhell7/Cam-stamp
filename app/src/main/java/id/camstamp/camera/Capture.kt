package id.camstamp.camera

import android.content.ContentValues
import android.content.Context
import android.graphics.*
import android.media.ExifInterface
import android.os.Build
import android.provider.MediaStore
import id.camstamp.data.ImageExt
import java.io.ByteArrayOutputStream
import java.io.File

object Photos {
    /** Decode dengan batas sisi terpanjang dan koreksi rotasi EXIF. */
    fun decode(file: File, maxSide: Int?): Bitmap {
        val o = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeFile(file.path, o)
        val long = maxOf(o.outWidth, o.outHeight)
        o.inSampleSize = 1
        while (maxSide != null && long / (o.inSampleSize * 2) >= maxSide) o.inSampleSize *= 2
        o.inJustDecodeBounds = false
        val b = requireNotNull(BitmapFactory.decodeFile(file.path, o))
        val m = Matrix()
        when (ExifInterface(file.path).getAttributeInt(ExifInterface.TAG_ORIENTATION, 1)) {
            ExifInterface.ORIENTATION_ROTATE_90 -> m.postRotate(90f)
            ExifInterface.ORIENTATION_ROTATE_180 -> m.postRotate(180f)
            ExifInterface.ORIENTATION_ROTATE_270 -> m.postRotate(270f)
        }
        val side = maxOf(b.width, b.height)
        if (maxSide != null && side > maxSide) m.postScale(maxSide.toFloat() / side, maxSide.toFloat() / side)
        return Bitmap.createBitmap(b, 0, 0, b.width, b.height, m, true)
    }

    @Suppress("DEPRECATION")
    fun encode(b: Bitmap, ext: ImageExt): ByteArray = ByteArrayOutputStream().use {
        val f = when (ext) {
            ImageExt.JPG -> Bitmap.CompressFormat.JPEG
            ImageExt.PNG -> Bitmap.CompressFormat.PNG
            ImageExt.WEBP -> Bitmap.CompressFormat.WEBP
        }
        b.compress(f, 92, it)
        it.toByteArray()
    }

    fun publish(c: Context, bytes: ByteArray, name: String, ext: ImageExt): String {
        val values = ContentValues().apply {
            put(MediaStore.Images.Media.DISPLAY_NAME, "$name.${ext.name.lowercase()}")
            put(MediaStore.Images.Media.MIME_TYPE, if (ext == ImageExt.JPG) "image/jpeg" else "image/${ext.name.lowercase()}")
            if (Build.VERSION.SDK_INT >= 29) put(MediaStore.Images.Media.RELATIVE_PATH, "DCIM/CamStamp")
        }
        val uri = requireNotNull(c.contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values))
        requireNotNull(c.contentResolver.openOutputStream(uri)).use { it.write(bytes) }
        return uri.toString()
    }
}
