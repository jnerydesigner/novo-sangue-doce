package br.com.sanguedoce.app.model

import com.google.gson.annotations.SerializedName

data class LoginResponse(
    @SerializedName("access_token")
    val accessToken: String,
    @SerializedName("refresh_token")
    val refreshToken: String,
    @SerializedName("expires_in")
    val expiresIn: Long
)

data class RefreshRequest(
    @SerializedName("refresh_token")
    val refreshToken: String
)
