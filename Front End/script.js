// ===========================================
// CONFIGURAÇÃO BÁSICA
// ===========================================
const API_BASE_URL = 'http://localhost:5242/api/Musicas'; // Ajuste a porta se necessário!

// Referências aos elementos do DOM
const telaMusicas = document.getElementById('tela-musicas');
const telaFormulario = document.getElementById('tela-formulario');
const formMusica = document.getElementById('form-musica');
const musicasContainer = document.querySelector('.musicas-container');
const btnMostrarForm = document.getElementById('btn-mostrar-form');
const btnCancelar = document.getElementById('btn-cancelar');
const musicaId = document.getElementById('musica-id');

// ===========================================
// LÓGICA DE NAVEGAÇÃO (SPA)
// ===========================================

// Função para mostrar a tela de listagem e esconder o formulário
const mostrarTelaMusicas = () => {
    telaMusicas.classList.remove('hidden');
    telaFormulario.classList.add('hidden');
    fetchMusicas(); // Recarrega a lista sempre que voltamos para a tela principal
};

// Função para mostrar o formulário
const mostrarTelaFormulario = (titulo, musica = null) => {
    document.getElementById('form-titulo').textContent = titulo;
    formMusica.reset();
    
    // Se for edição, preenche o formulário
    if (musica) {
        musicaId.value = musica.id;
        document.getElementById('nome').value = musica.nome;
        document.getElementById('artista').value = musica.artista;
        document.getElementById('duracao').value = musica.duracao;
        document.getElementById('genero').value = musica.genero;
        // Campos de arquivo (imagem e mp3) não são preenchidos por segurança
    } else {
        musicaId.value = ''; // Limpa o ID se for adição
    }
    
    telaMusicas.classList.add('hidden');
    telaFormulario.classList.remove('hidden');
};

// ===========================================
// AÇÕES DE EVENTO E CARREGAMENTO
// ===========================================

// Evento ao clicar em "Adicionar Nova Música"
btnMostrarForm.addEventListener('click', () => {
    mostrarTelaFormulario('Adicionar Nova Música');
});

// Evento ao clicar em "Cancelar" no formulário
btnCancelar.addEventListener('click', (e) => {
    e.preventDefault();
    mostrarTelaMusicas();
});

// Carregar músicas ao iniciar
document.addEventListener('DOMContentLoaded', () => {
    mostrarTelaMusicas();
});


// ===========================================
// FUNÇÕES DE COMUNICAÇÃO COM A API (CRUD)
// ===========================================

// 1. READ (GET) - Busca todas as músicas da API
const fetchMusicas = async () => {
    musicasContainer.innerHTML = 'Carregando músicas...';
    try {
        const response = await fetch(API_BASE_URL);
        const musicas = await response.json();

        musicasContainer.innerHTML = '';
        if (musicas && musicas.length > 0) {
            musicas.forEach(musica => {
                const card = criarMusicaCard(musica);
                musicasContainer.appendChild(card);
            });
        } else {
            musicasContainer.innerHTML = '<p>Nenhuma música cadastrada. Adicione uma!</p>';
        }
    } catch (error) {
        console.error('Erro ao buscar músicas:', error);
        musicasContainer.innerHTML = '<p>Erro ao conectar com a API. Verifique se o Backend está rodando.</p>';
    }
};

// 2. CREATE/UPDATE (POST/PUT) - Envia dados do formulário para a API
formMusica.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = musicaId.value;
    const metodo = id ? 'PUT' : 'POST';
    const url = id ? `${API_BASE_URL}/${id}` : API_BASE_URL;

    // Criar o objeto FormData para enviar arquivos e dados de texto
    const formData = new FormData(formMusica);

    if (metodo === 'PUT') {
        const musicaAtualizada = {
            id: parseInt(id),
            // CORREÇÃO: Usar PascalCase para coincidir com o atributo 'name' do HTML e o DTO
            nome: formData.get('Nome'), 
            artista: formData.get('Artista'),
            duracao: parseInt(formData.get('Duracao')),
            genero: formData.get('Genero'),
            // Os caminhos não podem ser atualizados via PUT no nosso escopo simples
            imagemCaminho: '', 
            musicaCaminho: ''
        };

        try {
            const response = await fetch(url, {
                method: metodo,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(musicaAtualizada)
            });
            
            if (response.ok) {
                alert(`Música ${musicaAtualizada.nome} atualizada com sucesso!`);
                mostrarTelaMusicas();
            } else {
                 alert('Erro ao atualizar a música (Erro HTTP ' + response.status + ')');
            }
        } catch (error) {
            console.error('Erro ao atualizar música:', error);
        }

    } else { // POST
        // O POST é mais complexo pois exige o envio do FormData com os arquivos
        try {
            const response = await fetch(url, {
                method: metodo,
                body: formData // Envia o FormData diretamente com arquivos e texto
            });

            if (response.ok) {
                const novaMusica = await response.json();
                alert(`Música ${novaMusica.nome} adicionada com sucesso!`);
                mostrarTelaMusicas();
            } else {
                alert('Erro ao adicionar música (Erro HTTP ' + response.status + ')');
            }
        } catch (error) {
            console.error('Erro ao adicionar música:', error);
        }
    }
});


// 3. DELETE - Exclui uma música
const excluirMusica = async (id, nome) => {
    if (confirm(`Tem certeza que deseja excluir a música "${nome}"?`)) {
        try {
            const response = await fetch(`${API_BASE_URL}/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                alert(`Música ${nome} excluída com sucesso!`);
                fetchMusicas(); // Recarrega a lista
            } else {
                alert('Erro ao excluir música.');
            }
        } catch (error) {
            console.error('Erro ao excluir música:', error);
        }
    }
};

// ===========================================
// FUNÇÕES DE CRIAÇÃO VISUAL (DOM) E PLAYER
// ===========================================

// Cria o card de música para a listagem
const criarMusicaCard = (musica) => {
    const card = document.createElement('div');
    card.className = 'musica-card';
    card.dataset.id = musica.id;

    // O baseUrl é o http://localhost:PORTA
    const baseUrl = API_BASE_URL.replace('/api/Musicas', '');
    
    // CORREÇÃO 2 APLICADA: O caminho é /uploads/nome.jpg. Basta concatenar a base.
    // Removemos o .substring(1) que causava o erro
    const imagemUrl = baseUrl + musica.imagemCaminho;
    const musicaUrl = baseUrl + musica.musicaCaminho;

    card.innerHTML = `
        <img src="${imagemUrl}" alt="Capa do Álbum">
        <h3>${musica.nome}</h3>
        <p>${musica.artista}</p>
        <p><small>${musica.genero} - ${formatarDuracao(musica.duracao)}</small></p>
        <div class="card-botoes">
            <button class="btn-tocar" data-musica-url="${musicaUrl}" data-musica-nome="${musica.nome}">Tocar</button>
            <button class="btn-editar">Editar</button>
            <button class="btn-excluir">Excluir</button>
        </div>
    `;

    // Adiciona ouvintes de eventos
    card.querySelector('.btn-tocar').addEventListener('click', (e) => {
        tocarMusica(e.target.dataset.musicaUrl, e.target.dataset.musicaNome);
    });

    card.querySelector('.btn-editar').addEventListener('click', () => {
        mostrarTelaFormulario('Editar Música', musica);
    });

    card.querySelector('.btn-excluir').addEventListener('click', () => {
        excluirMusica(musica.id, musica.nome);
    });

    return card;
};

// Função para tocar a música
const tocarMusica = (url, nome) => {
    const player = document.getElementById('audio-player');
    player.src = url;
    player.play();
    document.getElementById('musica-atual').textContent = `Tocando: ${nome}`;
};

// Função utilitária para formatar a duração (segundos -> MM:SS)
const formatarDuracao = (totalSegundos) => {
    const minutos = Math.floor(totalSegundos / 60);
    const segundos = totalSegundos % 60;
    return `${minutos.toString().padStart(2, '0')}:${segundos.toString().padStart(2, '0')}`;
};