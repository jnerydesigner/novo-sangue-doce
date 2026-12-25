package br.com.sanguedoce.app

import android.content.Context
import android.os.SystemClock
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.AtomicFile
import br.com.sanguedoce.app.model.LoginResponse
import java.io.File
import java.security.KeyStore
import java.util.UUID
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow

object AuthSession {
    private const val KEY_ALIAS = "sangue_doce_refresh"
    private const val NONCE_BYTES = 12
    private const val TOKEN_PATTERN = "[A-Za-z0-9_-]{43}"

    internal data class Credentials(
        val refreshToken: String,
        val accessToken: String? = null,
        val expiresAt: Long = 0,
        val rememberMe: Boolean,
        val loginId: UUID = UUID.randomUUID()
    ) {
        fun usableAccessToken(): String? =
            accessToken?.takeIf { SystemClock.elapsedRealtime() < expiresAt }
    }

    @Volatile
    private var credentials: Credentials? = null
    private lateinit var appContext: Context
    private val hasSession = MutableStateFlow(false)
    val signedIn = hasSession.asStateFlow()

    @Synchronized
    fun initialize(context: Context) {
        if (::appContext.isInitialized) return

        appContext = context.applicationContext
        // JWTs saved by earlier releases have no refresh credential.
        appContext.getSharedPreferences("auth_session", Context.MODE_PRIVATE).edit().clear().apply()
        val file = tokenFile()
        if (!file.baseFile.exists()) return

        val token = runCatching { decrypt(file.readFully()) }.getOrNull()
        if (token == null || !token.matches(Regex(TOKEN_PATTERN))) {
            file.delete()
            return
        }

        credentials = Credentials(refreshToken = token, rememberMe = true)
        hasSession.value = true
    }

    @Synchronized
    fun signIn(response: LoginResponse, rememberMe: Boolean) {
        save(response, rememberMe)
    }

    internal fun current(): Credentials? = credentials

    @Synchronized
    internal fun rotate(previous: Credentials, response: LoginResponse): Credentials? {
        if (credentials !== previous) return null

        try {
            save(response, previous.rememberMe, previous.loginId)
        } catch (error: Exception) {
            // The previous token was already consumed by the server.
            clear(previous)
            throw error
        }
        return credentials
    }

    @Synchronized
    internal fun clear(expected: Credentials? = credentials) {
        if (credentials !== expected) return
        tokenFile().delete()
        credentials = null
        hasSession.value = false
    }

    private fun save(response: LoginResponse, rememberMe: Boolean, loginId: UUID = UUID.randomUUID()) {
        require(response.refreshToken.matches(Regex(TOKEN_PATTERN)))
        require(response.accessToken.isNotBlank() && response.expiresIn > 0)
        val file = tokenFile()

        if (rememberMe) {
            val encrypted = encrypt(response.refreshToken)
            val stream = file.startWrite()
            try {
                stream.write(encrypted)
                file.finishWrite(stream)
            } catch (error: Exception) {
                file.failWrite(stream)
                throw error
            }
        } else {
            file.delete()
        }

        credentials = Credentials(
            refreshToken = response.refreshToken,
            accessToken = response.accessToken,
            expiresAt = SystemClock.elapsedRealtime() + response.expiresIn * 1000L,
            rememberMe = rememberMe,
            loginId = loginId
        )
        hasSession.value = true
    }

    private fun tokenFile() = AtomicFile(File(appContext.noBackupFilesDir, "refresh_token"))

    private fun encrypt(token: String): ByteArray {
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.ENCRYPT_MODE, encryptionKey())
        return cipher.iv + cipher.doFinal(token.toByteArray(Charsets.UTF_8))
    }

    private fun decrypt(stored: ByteArray): String {
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        val nonce = stored.copyOfRange(0, NONCE_BYTES)
        cipher.init(Cipher.DECRYPT_MODE, encryptionKey(), GCMParameterSpec(128, nonce))
        return cipher.doFinal(stored.copyOfRange(NONCE_BYTES, stored.size)).toString(Charsets.UTF_8)
    }

    private fun encryptionKey(): SecretKey {
        val keyStore = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        val existing = keyStore.getKey(KEY_ALIAS, null) as? SecretKey
        if (existing != null) return existing

        return KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore").run {
            init(
                KeyGenParameterSpec.Builder(
                    KEY_ALIAS,
                    KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
                )
                    .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                    .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                    .build()
            )
            generateKey()
        }
    }
}
