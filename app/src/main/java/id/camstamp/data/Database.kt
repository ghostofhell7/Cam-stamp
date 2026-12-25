package id.camstamp.data

import android.content.Context
import androidx.room.*
import kotlinx.coroutines.flow.Flow
import java.security.MessageDigest

enum class LocationSource { GPS, EXIF, MANUAL }

@Entity(tableName = "stamps", indices = [Index("takenAt"), Index("tag")])
data class StampRecord(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val originalPath: String,          // salinan asli privat, tidak pernah ditimpa
    val renderedUri: String? = null,
    val name: String,
    val takenAt: Long,
    val zoneId: String,
    val timeEdited: Boolean = false,
    val latitude: Double?,
    val longitude: Double?,
    val accuracyM: Float?,
    val locationSource: LocationSource,
    val altitudeM: Double?,
    val speedMps: Float?,
    val address: String = "",
    val plusCode: String = "",
    val customText: String = "",
    val tag: String = "",
    val configJson: String,            // StampConfig saat render, untuk edit ulang
    val hash: String = "",
    val updatedAt: Long = System.currentTimeMillis()
) {
    /** Penanda perubahan untuk audit, bukan bukti anti-manipulasi. */
    fun computeHash(image: ByteArray): String {
        val d = MessageDigest.getInstance("SHA-256")
        d.update(image)
        d.update("$takenAt|$timeEdited|$latitude|$longitude|$locationSource|$name".toByteArray())
        return d.digest().joinToString("") { "%02x".format(it) }
    }
}

@Entity(tableName = "presets", indices = [Index("name", unique = true)])
data class Preset(@PrimaryKey(autoGenerate = true) val id: Long = 0, val name: String, val configJson: String)

@Entity(tableName = "tags")
data class Tag(@PrimaryKey val name: String)

@Dao
interface StampDao {
    @Query("""SELECT * FROM stamps WHERE
        (:q = '' OR name LIKE '%'||:q||'%' OR address LIKE '%'||:q||'%')
        AND (:tag IS NULL OR tag = :tag) AND takenAt BETWEEN :from AND :to
        ORDER BY
        CASE WHEN :sort = 'DATE_ASC' THEN takenAt END ASC,
        CASE WHEN :sort = 'NAME' THEN name END COLLATE NOCASE ASC,
        CASE WHEN :sort = 'TAG' THEN tag END COLLATE NOCASE ASC,
        takenAt DESC""")
    fun search(q: String = "", tag: String? = null, from: Long = 0,
               to: Long = Long.MAX_VALUE, sort: String = "DATE_DESC"): Flow<List<StampRecord>>
    @Query("SELECT * FROM stamps ORDER BY updatedAt DESC LIMIT :n")
    fun recent(n: Int = 6): Flow<List<StampRecord>>
    @Query("SELECT * FROM stamps WHERE id = :id") suspend fun byId(id: Long): StampRecord?
    @Upsert suspend fun save(r: StampRecord): Long
    @Delete suspend fun delete(r: StampRecord)
}

@Dao
interface CatalogDao {
    @Query("SELECT * FROM presets ORDER BY name") fun presets(): Flow<List<Preset>>
    @Upsert suspend fun savePreset(p: Preset)
    @Delete suspend fun deletePreset(p: Preset)
    @Query("SELECT * FROM tags ORDER BY name") fun tags(): Flow<List<Tag>>
    @Insert(onConflict = OnConflictStrategy.IGNORE) suspend fun addTag(t: Tag)
}

@Database(entities = [StampRecord::class, Preset::class, Tag::class], version = 1, exportSchema = false)
abstract class AppDb : RoomDatabase() {
    abstract fun stamps(): StampDao
    abstract fun catalog(): CatalogDao
    companion object {
        @Volatile private var instance: AppDb? = null
        fun get(c: Context): AppDb = instance ?: synchronized(this) {
            instance ?: Room.databaseBuilder(c.applicationContext, AppDb::class.java, "camstamp.db")
                .build().also { instance = it }
        }
    }
}
