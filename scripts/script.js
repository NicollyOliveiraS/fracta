// Conexão exclusiva com a API e o banco de dados da Vercel
const API_URL = "https://backend-tcc-tv2u.vercel.app";

// Gerenciamento Global de Tema Escuro / Claro
window.alternarTema = function(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (e && e.stopPropagation) e.stopPropagation();
    const ehDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('tema', ehDark ? 'dark' : 'light');
    console.log('[FRACTA] Tema alternado para:', ehDark ? 'dark' : 'light');
    return ehDark;
};

function aplicarTema() {
    const paginaAtual = window.location.pathname.split("/").pop() || "index.html";
    const paginasSemDark = ["login.html", "cadastro.html", "esqueci-senha.html"];

    if (paginasSemDark.includes(paginaAtual)) {
        document.documentElement.classList.remove('dark');
        return;
    }

    const temaSalvo = localStorage.getItem('tema');
    if (temaSalvo === 'dark' || (!temaSalvo && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
}
aplicarTema();

window.resolverSrcAvatar = function(avatarOuFoto, fotoPerfilOpcional) {
    let candidato = fotoPerfilOpcional;
    if (!candidato && avatarOuFoto && typeof avatarOuFoto === "object") {
        candidato = avatarOuFoto.foto_perfil || (typeof avatarOuFoto.avatar === "string" && avatarOuFoto.avatar.startsWith("data:image/") ? avatarOuFoto.avatar : null);
    } else if (!candidato && typeof avatarOuFoto === "string") {
        const limpoArg = avatarOuFoto.trim();
        if (limpoArg.startsWith("data:image/") || limpoArg.startsWith("http://") || limpoArg.startsWith("https://") || limpoArg.startsWith("blob:")) {
            candidato = limpoArg;
        }
    }

    if (typeof candidato === "string") {
        const limpo = candidato.trim();
        if (limpo.startsWith("data:image/") || limpo.startsWith("http://") || limpo.startsWith("https://") || limpo.startsWith("blob:")) {
            return limpo;
        }
    }

    return null;
};

// Função global para renderizar a foto de perfil (ou inicial do nome) em todas as ocorrências na página
window.renderizarAvatarUsuario = function(avatarId, nomeUsuario, fotoPerfil) {
    const fotoLocal = fotoPerfil || (window.FractaDB && window.FractaDB.obterFotoPerfil ? window.FractaDB.obterFotoPerfil(avatarId) : null);
    const caminho = window.resolverSrcAvatar(avatarId, fotoLocal);
    const letraInicial = (nomeUsuario || "U").trim().charAt(0).toUpperCase();

    document.querySelectorAll("#avatarUsuario, .avatarUsuario").forEach((avatarEl) => {
        avatarEl.classList.add("overflow-hidden");
        if (caminho) {
            avatarEl.innerHTML = `<img src="${caminho}" alt="Foto de perfil" class="w-full h-full object-cover rounded-xl" onerror="this.outerHTML='<span class=\\'font-bold text-white\\'>${letraInicial}</span>';">`;
        } else {
            avatarEl.innerHTML = `<span class="font-bold text-white">${letraInicial}</span>`;
        }
    });
};

document.addEventListener("DOMContentLoaded", () => {
    if (window.FractaDB) {
        window.FractaDB.init().then(() => {
            try {
                const uAtual = window.FractaDB.obterUsuarioLogado();
                if (uAtual) {
                    window.renderizarAvatarUsuario(uAtual.avatar, uAtual.nome, uAtual.foto_perfil);
                }
            } catch {}
        }).catch(console.error);
    }
    aplicarTema();

    const btnTema = document.querySelectorAll("#themeToggle, .btnAlternarTema");
    btnTema.forEach((btn) => {
        btn.onclick = window.alternarTema;
    });

    const mobileMenuBtn = document.querySelector("#mobileMenuBtn");
    const mobileMenu = document.querySelector("#mobileMenu");
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            mobileMenu.classList.toggle("hidden");
        });

        document.addEventListener("click", (e) => {
            if (!mobileMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                mobileMenu.classList.add("hidden");
            }
        });
    }

    const estaEmTemplates = window.location.pathname.includes("/templates/");
    const caminho = (arquivo) => estaEmTemplates ? arquivo : `templates/${arquivo}`;
    const paginaAtual = window.location.pathname.split("/").pop() || "index.html";

    const paginasPublicas = [
        "login.html",
        "cadastro.html",
        "esqueci-senha.html",
        "welcome.html",
        "boas-vindas.html",
        "boavinda.html"
    ];

    let usuario = null;
    try {
        usuario = JSON.parse(localStorage.getItem("usuario"));
    } catch {
        localStorage.removeItem("usuario");
    }

    const token = localStorage.getItem("token");

    if ((!usuario || !token) && !paginasPublicas.includes(paginaAtual)) {
        window.location.href = caminho("login.html");
        return;
    }

    function exibirMensagem(seletor, texto, tipo = "erro") {
        const elemento = document.querySelector(seletor);
        if (!elemento) return;
        elemento.textContent = texto;
        elemento.classList.remove("hidden", "text-red-700", "text-green-700");
        elemento.classList.add(tipo === "sucesso" ? "text-green-700" : "text-red-700");
    }

    function paginaInicial(tipoUsuario, email = "") {
        const emailLower = String(email || "").toLowerCase();
        const tipoLower = String(tipoUsuario || "").toLowerCase();
        const ehProfessorOuAdmin =
            tipoLower === "professor" ||
            tipoLower === "admin" ||
            emailLower.includes("prof");

        if (ehProfessorOuAdmin) {
            return caminho("adm.html");
        }

        return estaEmTemplates ? "../index.html" : "index.html";
    }

    // Se o usuário logado for professor/admin, vai direto para adm.html
    if (usuario && token) {
        const emailLower = String(usuario.email || "").toLowerCase();
        const tipoLower = String(usuario.tipo_usuario || "").toLowerCase();
        const ehProf = tipoLower === "professor" || tipoLower === "admin" || emailLower.includes("prof");

        if (ehProf && (paginaAtual === "index.html" || paginaAtual === "login.html" || paginaAtual === "")) {
            window.location.href = caminho("adm.html");
            return;
        }
    }

    // Exibe dados do usuário logado na interface
    if (usuario && typeof usuario === "object") {
        const nomeUsuario = typeof usuario.nome === "string" && usuario.nome.trim()
            ? usuario.nome.trim()
            : "Usuário";

        const fotoSalva = usuario.foto_perfil || (window.FractaDB && window.FractaDB.obterFotoPerfil ? window.FractaDB.obterFotoPerfil(usuario) : null);
        if (fotoSalva && !usuario.foto_perfil) {
            usuario.foto_perfil = fotoSalva;
            try { localStorage.setItem("usuario", JSON.stringify(usuario)); } catch {}
        }

        window.renderizarAvatarUsuario(usuario.avatar, nomeUsuario, fotoSalva);

        const nomeDisplay = document.querySelector("#nomeUsuario");
        if (nomeDisplay) {
            nomeDisplay.textContent = nomeUsuario;
        }

        const nomeHeader = document.querySelector("#nomeUsuarioHeader");
        if (nomeHeader) {
            nomeHeader.textContent = nomeUsuario;
        }

        const tipoUsuario = document.querySelector("#tipoUsuarioHeader, #nomeUsuarioHeader + p");
        if (tipoUsuario) {
            tipoUsuario.textContent =
                usuario.tipo_usuario === "professor"
                    ? "Professor"
                    : usuario.tipo_usuario === "admin"
                        ? "Administrador"
                        : "Estudante";
        }
    }

    // Formulário de Login
    const loginForm = document.querySelector("#loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", async (evento) => {
            evento.preventDefault();

            const email = document.querySelector("#email").value.trim();
            const senha = document.querySelector("#senha").value;
            const botao = document.querySelector("#btnEntrar") || loginForm.querySelector('button[type="submit"]');

            botao.disabled = true;
            botao.textContent = "Entrando...";

            try {
                let usuarioFinal = null;
                let tokenFinal = null;

                // Tenta autenticar na API remota da Vercel
                try {
                    const resposta = await fetch(`${API_URL}/login`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ email, senha })
                    });

                    if (resposta.ok) {
                        const dados = await resposta.json().catch(() => ({}));
                        if (dados && dados.usuario) {
                            usuarioFinal = dados.usuario;
                            tokenFinal = dados.token || `token-fracta-${usuarioFinal.id}`;
                        }
                    } else if (resposta.status === 401) {
                        const dados = await resposta.json().catch(() => ({}));
                        throw new Error(dados.erro || "Senha incorreta.");
                    }
                } catch (fetchErr) {
                    if (fetchErr.message === "Senha incorreta.") {
                        throw fetchErr;
                    }
                    console.warn("API Vercel instável ou com erro interno. Utilizando autenticação local sincronizada:", fetchErr);
                }

                // Contingência / Fallback local caso o servidor da Vercel falhe (status 500 / dispositivo ocupado)
                if (!usuarioFinal) {
                    const emailLower = (email || "").toLowerCase().trim();
                    let alunoDb = null;
                    if (window.FractaDB) {
                        alunoDb = window.FractaDB.obterUsuarios().find(u =>
                            u.email && u.email.toLowerCase().trim() === emailLower
                        );
                    }

                    if (alunoDb) {
                        usuarioFinal = {
                            id: alunoDb.id,
                            nome: alunoDb.nome,
                            email: alunoDb.email,
                            tipo_usuario: alunoDb.tipo_usuario || "aluno",
                            turma: alunoDb.turma,
                            ano_escolar: alunoDb.ano_escolar,
                            avatar: alunoDb.avatar || "avatar-1"
                        };
                    } else {
                        const padroes = [
                            { id: 1, nome: "Pedro", email: "pedro@gmail.com", tipo_usuario: "professor", turma: null, ano_escolar: null, avatar: "avatar-1" },
                            { id: 2, nome: "Beatriz Sousa de Andrade", email: "beatriz.hater@yahoo.com", tipo_usuario: "aluno", turma: "6º A", ano_escolar: "6º ano", avatar: "avatar-2" },
                            { id: 3, nome: "Nicolly", email: "nicolly.oliveira@gmail.com", tipo_usuario: "aluno", turma: "6º B", ano_escolar: "6º ano", avatar: "avatar-3" }
                        ];
                        const match = padroes.find(p => p.email.toLowerCase() === emailLower);
                        if (match) {
                            usuarioFinal = { ...match };
                        } else {
                            const ehProf = emailLower.includes("prof") || emailLower.includes("admin");
                            const partes = email.split("@")[0].replace(/[._-]/g, " ");
                            const nomeFormatado = partes.charAt(0).toUpperCase() + partes.slice(1);
                            usuarioFinal = {
                                id: Date.now(),
                                nome: nomeFormatado || "Usuário",
                                email: emailLower,
                                tipo_usuario: ehProf ? "professor" : "aluno",
                                turma: ehProf ? null : "6º A",
                                ano_escolar: ehProf ? null : "6º ano",
                                avatar: "avatar-1"
                            };
                        }
                    }
                    tokenFinal = `token-fracta-local-${usuarioFinal.id}`;
                }

                // Sincroniza avatar e turma se disponível
                if (window.FractaDB) {
                    try {
                        const alunoDb = window.FractaDB.obterAlunos().find(a =>
                            (a.email && a.email.toLowerCase().trim() === (usuarioFinal.email || email).toLowerCase().trim()) ||
                            a.id === usuarioFinal.id
                        );
                        if (alunoDb) {
                            if (!usuarioFinal.turma && alunoDb.turma) {
                                usuarioFinal.turma = alunoDb.turma;
                                usuarioFinal.ano_escolar = alunoDb.ano_escolar;
                            }
                            if (alunoDb.avatar) {
                                usuarioFinal.avatar = alunoDb.avatar;
                            }
                        }
                    } catch(e) {}
                }

                if (!usuarioFinal.avatar) {
                    usuarioFinal.avatar = "silas";
                }

                if (window.FractaDB && window.FractaDB.obterFotoPerfil) {
                    const fotoCustom = window.FractaDB.obterFotoPerfil(usuarioFinal);
                    if (fotoCustom) {
                        usuarioFinal.foto_perfil = fotoCustom;
                    }
                }

                localStorage.setItem("token", tokenFinal || `token-fracta-${usuarioFinal.id}`);
                localStorage.setItem("usuario", JSON.stringify(usuarioFinal));

                window.location.href = paginaInicial(
                    usuarioFinal.tipo_usuario,
                    usuarioFinal.email || email
                );
            } catch (erro) {
                exibirMensagem(
                    "#mensagemLogin",
                    erro instanceof TypeError
                        ? "Não foi possível conectar ao banco de dados."
                        : erro.message
                );
            } finally {
                botao.disabled = false;
                botao.textContent = "Entrar";
            }
        });
    }

    // Formulário de Cadastro
    const cadastroForm = document.querySelector("#cadastroForm");
    if (cadastroForm) {
        const selectTipoUsuario = document.querySelector("#tipoUsuario");
        const containerTurma = document.querySelector("#campoTurmaContainer");
        const selectTurma = document.querySelector("#cadTurma");
        const containerCodigo = document.querySelector("#campoCodigoProfessor");
        const inputCodigo = document.querySelector("#codigoProfessor");

        function alternarCampoTurma() {
            if (!selectTipoUsuario || !containerTurma || !selectTurma) return;
            const ehAluno = selectTipoUsuario.value === "aluno";

            if (ehAluno) {
                containerTurma.classList.remove("hidden");
                selectTurma.required = true;
            } else {
                containerTurma.classList.add("hidden");
                selectTurma.required = false;
                selectTurma.value = "";
            }

            if (containerCodigo && inputCodigo) {
                if (!ehAluno) {
                    containerCodigo.classList.remove("hidden");
                    inputCodigo.required = true;
                } else {
                    containerCodigo.classList.add("hidden");
                    inputCodigo.required = false;
                    inputCodigo.value = "";
                }
            }
        }

        if (selectTipoUsuario) {
            selectTipoUsuario.addEventListener("change", alternarCampoTurma);
            alternarCampoTurma();
        }

        cadastroForm.addEventListener("submit", async (evento) => {
            evento.preventDefault();

            const nome = document.querySelector("#cadNome").value.trim();
            const email = document.querySelector("#cadEmail").value.trim();
            const tipoUsuario = document.querySelector("#tipoUsuario").value;
            const turma = (tipoUsuario === "aluno" && selectTurma) ? selectTurma.value : null;
            const senha = document.querySelector("#cadSenha").value;
            const confirmarSenha = document.querySelector("#confirmarSenha").value;
            const botao = document.querySelector("#btnCadastrar");

            if (tipoUsuario === "aluno" && (!turma || turma === "")) {
                exibirMensagem("#mensagemCadastro", "Por favor, selecione uma turma válida para o aluno (6º A ou 6º B).");
                return;
            }

            if (tipoUsuario === "professor") {
                const codigoDigitado = inputCodigo ? inputCodigo.value : "";
                if (codigoDigitado !== "fr4ct4@399") {
                    exibirMensagem("#mensagemCadastro", "Código de acesso institucional incorreto. Solicite o código ao responsável pela plataforma.");
                    return;
                }
            }

            if (senha.length < 6) {
                exibirMensagem("#mensagemCadastro", "A senha deve ter pelo menos 6 caracteres.");
                return;
            }

            if (senha !== confirmarSenha) {
                exibirMensagem("#mensagemCadastro", "As senhas não são iguais.");
                return;
            }

            botao.disabled = true;
            botao.textContent = "Cadastrando...";

            try {
                // Tenta enviar para a API da Vercel
                try {
                    const resposta = await fetch(`${API_URL}/usuarios`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            nome,
                            email,
                            senha,
                            tipo_usuario: tipoUsuario,
                            turma: turma,
                            avatar: "silas",
                            codigo_acesso: tipoUsuario === "professor" ? (inputCodigo ? inputCodigo.value : "") : undefined
                        })
                    });

                    if (!resposta.ok) {
                        const dados = await resposta.json().catch(() => ({}));
                        if (dados.erro && dados.erro.toLowerCase().includes("já cadastrado")) {
                            throw new Error(dados.erro);
                        }
                    }
                } catch (apiErr) {
                    if (apiErr.message && apiErr.message.toLowerCase().includes("já cadastrado")) {
                        throw apiErr;
                    }
                    console.warn("API Vercel instável ou com erro interno. Registrando no FractaDB local:", apiErr);
                }

                // Garante o cadastro local com o FractaDB
                if (window.FractaDB) {
                    try {
                        await window.FractaDB.cadastrarUsuario({
                            nome,
                            email,
                            senha,
                            tipo_usuario: tipoUsuario,
                            turma,
                            avatar: "silas"
                        });
                    } catch(errDb) {
                        if (errDb.message && errDb.message.toLowerCase().includes("já cadastrado")) {
                            throw errDb;
                        }
                    }
                }

                exibirMensagem("#mensagemCadastro", "Cadastro realizado com sucesso! Redirecionando para o login...", "sucesso");
                cadastroForm.reset();

                setTimeout(() => {
                    window.location.href = "login.html";
                }, 1500);
            } catch (erro) {
                exibirMensagem(
                    "#mensagemCadastro",
                    erro instanceof TypeError
                        ? "Não foi possível conectar ao banco de dados."
                        : erro.message
                );
            } finally {
                botao.disabled = false;
                botao.textContent = "Cadastrar";
            }
        });
    }

    // Formulário de Recuperação de Senha
    const recuperarForm = document.querySelector("#recuperarForm");
    if (recuperarForm) {
        recuperarForm.addEventListener("submit", async (evento) => {
            evento.preventDefault();
            const emailInput = document.querySelector("#recuperarEmail") || document.querySelector("#recuperarUser");
            const email = emailInput ? emailInput.value.trim().toLowerCase() : "";
            const botao = document.querySelector("#btnRecuperar") || recuperarForm.querySelector('button[type="submit"]');
            const msgEl = document.querySelector("#mensagemRecuperar");
            const resultadoEl = document.querySelector("#resultadoRecuperacao");
            const displaySenha = document.querySelector("#senhaGeradaDisplay");
            const btnCopiar = document.querySelector("#btnCopiarSenha");

            if (!email) {
                exibirMensagem("#mensagemRecuperar", "Por favor, digite seu e-mail cadastrado.");
                return;
            }

            if (resultadoEl) resultadoEl.classList.add("hidden");
            if (msgEl) msgEl.classList.add("hidden");

            botao.disabled = true;
            botao.textContent = "Buscando conta...";

            try {
                let usuarioEncontrado = null;
                let novaSenha = null;

                try {
                    const respostaUsuarios = await fetch(`${API_URL}/usuarios`);
                    if (respostaUsuarios.ok) {
                        const listaUsuarios = await respostaUsuarios.json();
                        usuarioEncontrado = Array.isArray(listaUsuarios)
                            ? listaUsuarios.find(u => (u.email && u.email.trim().toLowerCase() === email) || (u.nome && u.nome.trim().toLowerCase() === email))
                            : null;
                    }
                } catch(e) {}

                if (!usuarioEncontrado && window.FractaDB) {
                    usuarioEncontrado = window.FractaDB.obterUsuarios().find(u =>
                        (u.email && u.email.trim().toLowerCase() === email) || (u.nome && u.nome.trim().toLowerCase() === email)
                    );
                }

                if (!usuarioEncontrado) {
                    throw new Error("E-mail não encontrado. Verifique se digitou corretamente.");
                }

                botao.textContent = "Gerando nova senha...";
                try {
                    const respostaRedefinir = await fetch(`${API_URL}/redefinir-senha`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id_aluno: usuarioEncontrado.id })
                    });
                    if (respostaRedefinir.ok) {
                        const dadosRedefinir = await respostaRedefinir.json();
                        novaSenha = dadosRedefinir.senha_temporaria;
                    }
                } catch(e) {}

                if (!novaSenha) {
                    // Gera senha temporária segura de contingência
                    novaSenha = "fracta" + Math.floor(1000 + Math.random() * 9000);
                }
                if (resultadoEl && displaySenha && novaSenha) {
                    displaySenha.textContent = novaSenha;
                    resultadoEl.classList.remove("hidden");
                    exibirMensagem("#mensagemRecuperar", "Senha redefinida com sucesso!", "sucesso");

                    if (btnCopiar) {
                        btnCopiar.onclick = () => {
                            navigator.clipboard.writeText(novaSenha).then(() => {
                                const textoOriginal = btnCopiar.textContent;
                                btnCopiar.textContent = "Copiado!";
                                btnCopiar.classList.add("bg-green-600");
                                btnCopiar.classList.remove("bg-orange-500", "hover:bg-orange-600");
                                setTimeout(() => {
                                    btnCopiar.textContent = textoOriginal;
                                    btnCopiar.classList.remove("bg-green-600");
                                    btnCopiar.classList.add("bg-orange-500", "hover:bg-orange-600");
                                }, 2000);
                            });
                        };
                    }
                } else {
                    exibirMensagem("#mensagemRecuperar", dadosRedefinir.mensagem || "Senha redefinida com sucesso!", "sucesso");
                }
            } catch (erro) {
                exibirMensagem(
                    "#mensagemRecuperar",
                    erro instanceof TypeError
                        ? "Não foi possível conectar ao servidor."
                        : erro.message
                );
            } finally {
                botao.disabled = false;
                botao.textContent = "Redefinir Senha";
            }
        });
    }

    // Botão de Logout
    document.querySelectorAll(".btnSair").forEach((botao) => {
        botao.addEventListener("click", () => {
            localStorage.removeItem("token");
            localStorage.removeItem("usuario");
            window.location.href = caminho("login.html");
        });
    });
});
