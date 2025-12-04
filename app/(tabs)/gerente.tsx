import React, { useState, useEffect } from 'react';
import { StyleSheet, FlatList, Text, View, ActivityIndicator, SafeAreaView, Image, TextInput, TouchableOpacity, Alert, Platform } from 'react-native';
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

export default function GerenteScreen() {
  const [tableName, setTableName] = useState('Vitrine');
  const [dados, setDados] = useState<Produto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Produto | null>(null);
  const [form, setForm] = useState<{ title: string; price: string; description: string; image: string }>({ title: '', price: '', description: '', image: '' });
  const [isSaving, setIsSaving] = useState(false);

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

  const handleInput = (field: keyof Produto, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (editing) {
        // Editar produto
        const { error } = await supabase
          .from('Vitrine')
          .update({
            title: form.title,
            price: Number(form.price),
            description: form.description,
            image: form.image,
          })
          .eq('id', editing.id);
        if (error) throw error;
        Alert.alert('Produto atualizado!');
      } else {
        // Adicionar produto
        const { error } = await supabase
          .from('Vitrine')
          .insert({
            title: form.title,
            price: Number(form.price),
            description: form.description,
            image: form.image,
          });
        if (error) throw error;
        Alert.alert('Produto adicionado!');
      }
  setForm({ title: '', price: '', description: '', image: '' });
      setEditing(null);
      fetchDados('Vitrine');
    } catch (err: any) {
      Alert.alert('Erro ao salvar', err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: Produto) => {
    setEditing(item);
    setForm({
      title: item.title || '',
      price: item.price !== undefined ? String(item.price) : '',
      description: item.description || '',
      image: item.image || '',
    });
  };

  const handleDelete = (id: number | string) => {
    console.log('[Gerente] handleDelete called with id:', id, 'type:', typeof id);

    // Fallback: no web o Alert.alert às vezes não aparece; use window.confirm
    const askConfirmation = (callback: () => void) => {
      if (Platform.OS === 'web') {
        // window.confirm retorna booleano síncrono
        const ok = window.confirm(`Tem certeza que deseja remover o produto ${id}?`);
        if (ok) callback();
      } else {
        Alert.alert('Remover produto', `Tem certeza que deseja remover o produto ${id}?`, [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Remover', style: 'destructive', onPress: () => callback() },
        ]);
      }
    };

    askConfirmation(() => {
      // Use IIFE para executar async dentro do callback
      (async () => {
        setIsLoading(true);
        try {
          console.log('[Gerente] executando delete no supabase para id (orig):', id, 'typeof:', typeof id);

          // Normalize o id para corresponder ao tipo armazenado no banco.
          const normalizeId = (rawId: number | string) => {
            const s = String(rawId);
            // se for um inteiro sem sinal, retorne Number, caso contrário retorne string (uuid, bigint strings, etc.)
            return /^\d+$/.test(s) ? Number(s) : s;
          };

          const idValue = normalizeId(id);
          console.log('[Gerente] id normalizado para delete:', idValue, 'tipo:', typeof idValue);

          // Realiza a deleção usando o id normalizado.
          const { data, error, status } = await supabase
            .from('Vitrine')
            .delete()
            .eq('id', idValue)
            .select();

          console.log('[Gerente] delete response:', { data, error, status });

          if (error) {
            console.error('[Gerente] erro detalhado:', error);
            Alert.alert('Erro ao remover', `${error.message} (Status: ${status})`);
            return;
          }

          console.log('[Gerente] deletado com sucesso, registros afetados:', data);
          // Atualiza estado local removendo o item deletado para resposta mais rápida na UI
          if (data && Array.isArray(data) && data.length > 0) {
            setDados((prev) => prev.filter((p) => p.id !== id));
            Alert.alert('Produto removido com sucesso!');
          } else {
            // Se o retorno não indicar linhas removidas, reconsulta para sincronizar
            console.warn('[Gerente] delete retornou sem registros; atualizando lista via fetchDados.');
            fetchDados('Vitrine');
          }
        } catch (err: any) {
          console.error('[Gerente] erro ao remover:', err);
          Alert.alert('Erro ao remover', err.message || String(err));
        } finally {
          setIsLoading(false);
        }
      })();
    });
  };

  const renderProductCard = ({ item }: { item: Produto }) => (
    <View style={styles.card}>
      {item.image ? (
        <View style={styles.imageContainer}>
          <Image source={{ uri: item.image }} style={styles.image} />
        </View>
      ) : (
        <View style={[styles.imageContainer, styles.noImagePlaceholder]}>
          <ThemedText style={styles.noImageText}>Sem imagem</ThemedText>
        </View>
      )}
      <View style={styles.cardContent}>
        <ThemedText type="defaultSemiBold" style={styles.productTitle}>{item.title || 'Sem título'}</ThemedText>
        {item.description && <Text style={styles.description}>{item.description}</Text>}
        <View style={styles.priceContainer}>
          <ThemedText type="defaultSemiBold" style={styles.price}>R$ {item.price ? item.price.toFixed(2) : '0.00'}</ThemedText>
        </View>
        <View style={styles.idBadge}><Text style={styles.idText}>ID: {item.id}</Text></View>
        <View style={styles.cardActions}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => handleEdit(item)}>
            <Text style={styles.actionEdit}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item.id)}>
            <Text style={styles.actionDelete}>Remover</Text>
          </TouchableOpacity>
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
        <ThemedText type="title">Painel do Gerente</ThemedText>
        {dados.length > 0 && (
          <View style={styles.badgeContainer}>
            <Text style={styles.badge}>{dados.length} produtos</Text>
          </View>
        )}
      </View>

      {/* Formulário de Adição/Edição */}
      <View style={styles.formContainer}>
        <Text style={styles.formTitle}>{editing ? 'Editar Produto' : 'Adicionar Produto'}</Text>
        <TextInput
          style={styles.input}
          placeholder="Título"
          value={form.title}
          onChangeText={v => handleInput('title', v)}
          placeholderTextColor="#bbb"
        />
        <TextInput
          style={styles.input}
          placeholder="Preço"
          value={form.price?.toString() || ''}
          onChangeText={v => handleInput('price', v)}
          keyboardType="numeric"
          placeholderTextColor="#bbb"
        />
        <TextInput
          style={styles.input}
          placeholder="Descrição"
          value={form.description || ''}
          onChangeText={v => handleInput('description', v)}
          placeholderTextColor="#bbb"
        />
        <TextInput
          style={styles.input}
          placeholder="URL da Imagem"
          value={form.image || ''}
          onChangeText={v => handleInput('image', v)}
          placeholderTextColor="#bbb"
        />
        <View style={styles.formActions}>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={isSaving}>
            <Text style={styles.saveBtnText}>{editing ? 'Salvar Alterações' : 'Adicionar Produto'}</Text>
          </TouchableOpacity>
          {editing && (
            <TouchableOpacity style={styles.cancelBtn} onPress={() => { setEditing(null); setForm({ title: '', price: '', description: '', image: '' }); }}>
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </TouchableOpacity>
          )}
        </View>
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
  cardActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  actionBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#16213e',
  },
  actionEdit: {
    color: '#00d4ff',
    fontWeight: 'bold',
  },
  actionDelete: {
    color: '#ff6b6b',
    fontWeight: 'bold',
  },
  formContainer: {
    backgroundColor: '#16213e',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  formTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#0f3460',
    color: '#fff',
    borderWidth: 1,
    borderColor: '#1a3a52',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    fontSize: 14,
  },
  formActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  saveBtn: {
    backgroundColor: '#00d4ff',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  saveBtnText: {
    color: '#16213e',
    fontWeight: 'bold',
    fontSize: 14,
  },
  cancelBtn: {
    backgroundColor: '#ff6b6b',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  cancelBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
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
