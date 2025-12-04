import React, { useState, useEffect } from 'react';
import { StyleSheet, FlatList, Text, View, ActivityIndicator, SafeAreaView, Image } from 'react-native';
import { supabase } from '@/lib/supabase';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Link } from 'expo-router';

interface Produto {
  id: number;
  title: string;
  price: number;
  description?: string;
  image?: string;
  [key: string]: any;
}

export default function VisualizacaoScreen() {
  const [tableName, setTableName] = useState('Vitrine');
  const [dados, setDados] = useState<Produto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDados('Vitrine');
  }, []);

  const fetchDados = async (table: string) => {
    setIsLoading(true);
    setError(null);
    try {
      console.log(`Tentando buscar dados da tabela: ${table}`);
      
      const { data, error: supabaseError, status } = await supabase
        .from(table)
        .select('*')
        .limit(100);

      console.log('Status:', status);
      console.log('Erro:', supabaseError);
      console.log('Dados:', data);
      console.log('Dados length:', data?.length);

      if (supabaseError) {
        setError(`Erro: ${supabaseError.message}\n\nTabela: "${table}"\n\nTente outra tabela ou verifique as permissões`);
        return;
      }

      if (!data || data.length === 0) {
        setError(`Tabela "${table}" encontrada, mas está vazia ou sem dados acessíveis`);
        setDados([]);
        return;
      }

      console.log(`Sucesso! ${data.length} registros carregados`);
      setDados(data);
    } catch (err: any) {
      setError(`Erro de conexão: ${err.message}`);
      console.error('Erro:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const renderProductCard = ({ item }: { item: Produto }) => (
    <View style={styles.card}>
      {/* Imagem do Produto */}
      {item.image && (
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: item.image }}
            style={styles.image}
            defaultSource={require('@/assets/images/react-logo.png')}
          />
        </View>
      )}
      {!item.image && (
        <View style={[styles.imageContainer, styles.noImagePlaceholder]}>
          <ThemedText style={styles.noImageText}>Sem imagem</ThemedText>
        </View>
      )}

      {/* Informações do Produto */}
      <View style={styles.cardContent}>
        <ThemedText type="defaultSemiBold" style={styles.productTitle}>
          {item.title || 'Sem título'}
        </ThemedText>

        {item.description && (
          <Text style={styles.description}>{item.description}</Text>
        )}

        <View style={styles.priceContainer}>
          <ThemedText type="defaultSemiBold" style={styles.price}>
            R$ {item.price ? item.price.toFixed(2) : '0.00'}
          </ThemedText>
        </View>

        {/* Informações adicionais */}
        <View style={styles.idBadge}>
          <Text style={styles.idText}>ID: {item.id}</Text>
        </View>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#0a7ea4" />
          <ThemedText style={styles.loadingText}>Carregando produtos...</ThemedText>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Link href="/" asChild>
        <ThemedText style={styles.link} type="link">Voltar</ThemedText>
        </Link>
        <ThemedText type="title">Vitrine</ThemedText>
        {dados.length > 0 && (
          <View style={styles.badgeContainer}>
            <Text style={styles.badge}>{dados.length} produtos</Text>
          </View>
        )}
      </View>

      {/* Mensagem de Erro */}
      {error && (
        <View style={styles.errorContainer}>
          <ThemedText style={styles.errorText}>❌ {error}</ThemedText>
        </View>
      )}

      {/* Estado Vazio */}
      {dados.length === 0 && !error && !isLoading && (
        <View style={styles.emptyContainer}>
          <ThemedText type="subtitle">Tabela Vazia</ThemedText>
          <Text style={styles.emptyText}>
            A tabela "Vitrine" foi encontrada com sucesso, mas não contém dados visíveis.
          </Text>
          <Text style={styles.emptyHint}>Possíveis motivos:</Text>
          <Text style={styles.emptyHint}>• A tabela pode estar vazia</Text>
          <Text style={styles.emptyHint}>• RLS pode estar bloqueando a leitura</Text>
          <Text style={styles.emptyHint}>• Verifique as permissões no Supabase</Text>
        </View>
      )}

      {/* Lista de Produtos */}
      {dados.length > 0 && (
        <FlatList
          data={dados}
          renderItem={renderProductCard}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          columnWrapperStyle={styles.row}
          scrollEnabled={true}
          contentContainerStyle={styles.gridContent}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1c1c2dff',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#16213e',
    borderBottomWidth: 1,
    borderBottomColor: '#0f3460',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
    link: {
      color: '#0a7ea4',
      fontWeight: '600',
    },
  badgeContainer: {
    backgroundColor: '#0a7ea4',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  badge: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  gridContent: {
    padding: 12,
  },
  row: {
    gap: 12,
  },
  card: {
    flex: 1,
    backgroundColor: '#0f3460',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  imageContainer: {
    width: '100%',
    height: 180,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  noImagePlaceholder: {
    backgroundColor: '#e8e8e8',
  },
  noImageText: {
    color: '#999',
    fontSize: 12,
  },
  cardContent: {
    padding: 12,
    backgroundColor: '#0f3460',
  },
  productTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 6,
  },
  description: {
    fontSize: 12,
    color: '#bbb',
    marginBottom: 8,
    lineHeight: 16,
  },
  priceContainer: {
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1a3a52',
  },
  price: {
    fontSize: 16,
    color: '#00d4ff',
    fontWeight: 'bold',
  },
  idBadge: {
    backgroundColor: '#1a3a52',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  idText: {
    fontSize: 10,
    color: '#aaa',
    fontWeight: '500',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  loadingText: {
    marginTop: 12,
    color: '#fff',
  },
  errorContainer: {
    marginHorizontal: 16,
    marginVertical: 12,
    padding: 12,
    backgroundColor: '#4a1414',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#ff6b6b',
  },
  errorText: {
    color: '#ff9999',
    fontSize: 13,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#1a1a2e',
  },
  emptyText: {
    fontSize: 14,
    color: '#bbb',
    marginVertical: 12,
    textAlign: 'center',
  },
  emptyHint: {
    fontSize: 12,
    color: '#888',
    marginVertical: 2,
    textAlign: 'center',
  },
});
