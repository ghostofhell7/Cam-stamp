plugins {
    id("com.android.application")
}

android {
    namespace = "com.andrian.camstamp"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.andrian.camstamp"
        minSdk = 29
        targetSdk = 34
        versionCode = 1
        versionName = "2.1"
    }

    buildTypes {
        release { isMinifyEnabled = false }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation("androidx.webkit:webkit:1.11.0")
}
