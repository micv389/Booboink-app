plugins {
    id("com.android.application")
}

val ksPath = System.getenv("KEYSTORE_PATH") ?: ""
val ksStorePass = System.getenv("KEYSTORE_PASSWORD") ?: System.getenv("KEY_PASS") ?: ""
val ksAlias = System.getenv("KEY_ALIAS") ?: "k"
val ksKeyPass = System.getenv("KEY_PASSWORD") ?: ksStorePass

android {
    namespace = "de.micv.booboink"
    compileSdk = 35

    defaultConfig {
        applicationId = "de.micv.booboink"
        minSdk = 26
        targetSdk = 35
        versionCode = (System.getenv("VERSION_CODE")?.toIntOrNull()) ?: 20919
        versionName = System.getenv("VERSION_NAME")?.takeIf { it.isNotBlank() } ?: "2.9.19"
    }

    signingConfigs {
        if (ksPath.isNotBlank() && file(ksPath).exists()) {
            create("release") {
                storeFile = file(ksPath)
                storePassword = ksStorePass
                keyAlias = ksAlias
                keyPassword = ksKeyPass
                enableV1Signing = true
                enableV2Signing = true
                enableV3Signing = true
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            isShrinkResources = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            signingConfigs.findByName("release")?.let {
                signingConfig = it
            }
        }
        debug {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation(platform("org.jetbrains.kotlin:kotlin-bom:1.8.22"))
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.12.1")
}
