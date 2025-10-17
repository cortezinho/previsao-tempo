import React, { useState, useCallback } from 'react';
import { StyleSheet, View, Text, TextInput, Button, ActivityIndicator, Alert, Keyboard } from 'react-native';
import axios from 'axios';

const API_KEY = '5641e0898f0c419a92e224152251710';
const BASE_URL = 'https://api.weatherapi.com/v1/current.json';

export default function App() {
  const [city, setCity] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchWeather = useCallback(async () => {
    Keyboard.dismiss();

    if (!city.trim()) {
      Alert.alert('Atenção', 'Por favor, insira o nome da cidade.');
      return;
    }

    setLoading(true);
    setError(null);
    setWeatherData(null);

    try {
      const response = await axios.get(BASE_URL, {
        params: {
          q: city,
          key: API_KEY,
          lang: 'pt'
        }
      });

      const data = response.data;

      const mappedData = {
        main: {
          temp: data.current.temp_c,
          humidity: data.current.humidity,
        },
        weather: [{
          description: data.current.condition.text,
        }],
        name: data.location.name
      };

      setWeatherData(mappedData);

    } catch (err) {
      console.error('Erro na requisição:', err);

      if (err.response) {
        if (err.response.status === 400) {
          setError(`Cidade "${city}" não encontrada ou dados de entrada inválidos.`);
        } else if (err.response.status === 401 || err.response.status === 403) {
          setError('Erro de autenticação: Chave de API inválida ou expirada/não ativada.');
        } else {
          setError(`Erro do servidor: ${err.response.data.error.message || 'Erro desconhecido'}`);
        }
      } else if (err.request) {
        setError('Não foi possível conectar ao servidor. Verifique sua conexão de internet.');
      } else {
        setError('Ocorreu um erro inesperado. Tente novamente.');
      }

    } finally {
      setLoading(false);
    }
  }, [city]);

  const WeatherDisplay = () => {
    if (!weatherData) return null;

    const tempCelsius = Math.round(weatherData.main.temp);
    const humidity = weatherData.main.humidity;
    const description = weatherData.weather[0].description;
    const locationName = weatherData.name;

    return (
      <View style={styles.resultContainer}>
        <Text style={styles.cityText}>{locationName}</Text>
        <Text style={styles.temperatureText}>{tempCelsius}°C</Text>
        <Text style={styles.descriptionText}>{description.charAt(0).toUpperCase() + description.slice(1)}</Text>
        <Text style={styles.detailText}>Humidade: {humidity}%</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Previsão do Tempo</Text>

      <TextInput
        style={styles.input}
        placeholder="Digite o nome da cidade"
        value={city}
        onChangeText={setCity}
        placeholderTextColor="#999"
        onSubmitEditing={fetchWeather}
      />

      <Button
        title={loading ? 'Buscando...' : 'Buscar Tempo'}
        onPress={fetchWeather}
        disabled={loading}
        color="#007bff"
      />

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007bff" />
          <Text style={styles.loadingText}>Carregando dados...</Text>
        </View>
      )}

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Erro:</Text>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {!loading && !error && <WeatherDisplay />}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f0f4f8',
    paddingTop: 140,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    height: 50,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 20,
    backgroundColor: '#fff',
    fontSize: 18,
    color: '#333',
  },
  loadingContainer: {
    marginTop: 30,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#007bff',
  },
  errorContainer: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#ffdddd',
    borderColor: '#ff4d4d',
    borderWidth: 1,
    borderRadius: 8,
    alignItems: 'center',
  },
  errorText: {
    color: '#ff4d4d',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
  resultContainer: {
    marginTop: 40,
    padding: 25,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    alignItems: 'center',
  },
  cityText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 10,
  },
  temperatureText: {
    fontSize: 64,
    fontWeight: '200',
    color: '#007bff',
    marginBottom: 5,
  },
  descriptionText: {
    fontSize: 20,
    fontWeight: '400',
    color: '#555',
    marginBottom: 15,
  },
  detailText: {
    fontSize: 18,
    color: '#777',
  }
});