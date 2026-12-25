package br.com.sanguedoce.app.api

import br.com.sanguedoce.app.AuthSession
import br.com.sanguedoce.app.model.LoginRequest
import br.com.sanguedoce.app.model.LoginResponse
import br.com.sanguedoce.app.model.RefreshRequest
import java.io.IOException
import java.util.concurrent.TimeUnit
import okhttp3.OkHttpClient
import okhttp3.Request
import retrofit2.Call
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import retrofit2.http.Body
import retrofit2.http.POST

object RetrofitClient {
    private const val BASE_URL = "https://api.sanguedoce.com.br/"
    private val refreshLock = Any()

    private val authApi: MobileAuthApi by lazy {
        val client = OkHttpClient.Builder()
            .retryOnConnectionFailure(false)
            .followRedirects(false)
            .callTimeout(15, TimeUnit.SECONDS)
            .build()
        retrofit(client).create(MobileAuthApi::class.java)
    }

    suspend fun login(request: LoginRequest): LoginResponse = authApi.login(request)

    fun logout(): Boolean = synchronized(refreshLock) {
        val session = AuthSession.current() ?: return@synchronized true
        try {
            val result = authApi.logout(RefreshRequest(session.refreshToken)).execute()
            result.errorBody()?.close()
            result.isSuccessful
        } catch (_: IOException) {
            false
        } finally {
            AuthSession.clear(session)
        }
    }

    val api: ApiService by lazy {
        val client = OkHttpClient.Builder()
            .followRedirects(false)
            .addInterceptor { chain ->
                val request = chain.request()
                val session = AuthSession.current()
                val token = session?.usableAccessToken() ?: refresh(session)?.usableAccessToken()
                if (session != null && AuthSession.current()?.loginId != session.loginId) {
                    throw IOException("Sessão expirada.")
                }
                val response = chain.proceed(request.withBearer(token))

                if (response.code != 401 || token == null || request.body?.isOneShot() == true) {
                    return@addInterceptor response
                }

                response.close()
                val replacement = refresh(session, token)?.usableAccessToken()
                    ?: throw IOException("Sessão expirada.")

                chain.proceed(request.withBearer(replacement))
            }
            .build()

        retrofit(client).create(ApiService::class.java)
    }

    private fun refresh(
        observed: AuthSession.Credentials?,
        rejectedToken: String? = null
    ): AuthSession.Credentials? = synchronized(refreshLock) {
        if (observed == null) return@synchronized null
        val current = AuthSession.current() ?: return@synchronized null
        if (current.loginId != observed.loginId) return@synchronized null
        val token = current.usableAccessToken()
        if (token != null && token != rejectedToken) return@synchronized current

        val response = authApi.refresh(RefreshRequest(current.refreshToken)).execute()
        val replacement = response.body()
        if (response.isSuccessful && replacement != null) {
            return@synchronized AuthSession.rotate(current, replacement)
        }

        response.errorBody()?.close()
        if (response.code() == 401) {
            AuthSession.clear(current)
            return@synchronized null
        }

        throw IOException("Não foi possível renovar a sessão.")
    }

    private fun Request.withBearer(token: String?): Request =
        if (token == null) this else newBuilder().header("Authorization", "Bearer $token").build()

    private fun retrofit(client: OkHttpClient) = Retrofit.Builder()
        .baseUrl(BASE_URL)
        .client(client)
        .addConverterFactory(GsonConverterFactory.create())
        .build()

    private interface MobileAuthApi {
        @POST("auth/mobile/login")
        suspend fun login(@Body request: LoginRequest): LoginResponse

        @POST("auth/mobile/refresh")
        fun refresh(@Body request: RefreshRequest): Call<LoginResponse>

        @POST("auth/mobile/logout")
        fun logout(@Body request: RefreshRequest): Call<Void>
    }
}
