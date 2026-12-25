package br.com.sanguedoce.app

import android.content.Intent
import android.os.Bundle
import android.widget.Toast
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import br.com.sanguedoce.app.api.RetrofitClient
import br.com.sanguedoce.app.repository.TodayRepository
import br.com.sanguedoce.app.ui.SangueDoceStatusBarScrim
import br.com.sanguedoce.app.ui.configureSangueDoceSystemBars
import br.com.sanguedoce.app.ui.today.TodayRoute
import br.com.sanguedoce.app.ui.today.TodayViewModel
import br.com.sanguedoce.app.ui.today.TodayViewModelFactory

import androidx.lifecycle.lifecycleScope
import kotlinx.coroutines.launch


class MainActivity : AuthenticatedActivity() {
    private val viewModel: TodayViewModel by viewModels {
        TodayViewModelFactory(
            TodayRepository(RetrofitClient.api)
        )
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        configureSangueDoceSystemBars()

        setContent {
            MaterialTheme {
                Box {
                    val uiState by viewModel
                        .uiState
                        .collectAsStateWithLifecycle()

                    TodayRoute(
                        uiState = uiState,
                        onRetry = viewModel::loadReadings,
                        onHomeClick = {
                            startActivity(Intent(this@MainActivity, HomeActivity::class.java))
                            finish()
                        },
                        onAddClick = {
                            startActivity(Intent(this@MainActivity, AddReadingActivity::class.java))
                        },
                        onContentClick = {
                            startActivity(Intent(this@MainActivity, MealsActivity::class.java))
                            finish()
                        },
                        onProfileClick = {
                            startActivity(Intent(this@MainActivity, ProfileActivity::class.java))
                            finish()
                        },
                        onEditClick = { reading ->
                            startActivity(Intent(this@MainActivity, AddReadingActivity::class.java).apply {
                                putExtra(AddReadingActivity.EXTRA_EDIT_MODE, true)
                                putExtra(AddReadingActivity.EXTRA_MEASUREMENT_ID, reading.id)
                                putExtra(AddReadingActivity.EXTRA_GLUCOSE_VALUE, reading.glucoseValueMgDl)
                                putExtra(AddReadingActivity.EXTRA_NOTE_TYPE, reading.noteType)
                            })
                        },
                        onDeleteClick = { reading ->
                            lifecycleScope.launch {
                                try {
                                    RetrofitClient.api.deleteMeasurement(reading.id)
                                    Toast.makeText(
                                        this@MainActivity,
                                        "Medição excluída",
                                        Toast.LENGTH_SHORT
                                    ).show()

                                    viewModel.loadReadings()

                                } catch(e: Exception) {
                                    Toast.makeText(this@MainActivity, "Erro ao Excluir a Medição: ${reading.id}", Toast.LENGTH_SHORT).show()

                                }
                            }
                        }
                    )

                    SangueDoceStatusBarScrim(
                        modifier = Modifier.align(Alignment.TopCenter)
                    )
                }
            }
        }
    }

    override fun onResume() {
        super.onResume()
        if (AuthSession.signedIn.value) viewModel.loadReadings()
    }

}
