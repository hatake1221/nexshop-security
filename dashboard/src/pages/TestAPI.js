import React, { useState, useEffect } from 'react';
import { Container, Button, Alert } from 'react-bootstrap';
import axios from 'axios';

const TestAPI = () => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const testAPI = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      console.log('Testando API...');
      const response = await axios.get('http://localhost:5000/api/security/events');
      console.log('Resposta da API:', response.data);
      setResult(response.data);
    } catch (err) {
      console.error('Erro na API:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-4">
      <h2>Teste da API</h2>
      
      <Button onClick={testAPI} disabled={loading} className="mb-3">
        {loading ? 'Testando...' : 'Testar API'}
      </Button>

      {error && (
        <Alert variant="danger">
          <strong>Erro:</strong> {error}
        </Alert>
      )}

      {result && (
        <Alert variant="success">
          <strong>Sucesso!</strong> API funcionando corretamente.
          <pre className="mt-2">{JSON.stringify(result, null, 2)}</pre>
        </Alert>
      )}
    </Container>
  );
};

export default TestAPI;


