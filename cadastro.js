// SISTEMA PRINCIPAL
class SistemaCadastro {
    constructor() {
        this.currentCadastro = null;
        this.currentPage = 'login';
        this.tipoCadastro = 'PF';
        this.editingId = null;
        this.isLoggedIn = false;
        
        // Verificar compatibilidade
        if (typeof(Storage) === "undefined") {
            this.showAlert('loginAlert', 'Seu navegador não suporta armazenamento local. O sistema não funcionará corretamente.', 'error');
            return;
        }
        
        // Inicializar dados
        this.inicializarDados();
        
        // Inicializar admin padrão
        this.inicializarAdminPadrao();
        
        // Adicionar usuário demo
        this.adicionarUsuarioDemo();
        
        // Inicializar sistema
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.carregarUFs();
        this.aplicarMascaras();
    }
    
    // Navegação entre páginas
    showPage(page) {
        this.currentPage = page;
        
        // Esconder todas as páginas
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        
        // Mostrar página solicitada
        document.getElementById(`${page}Page`).classList.add('active');
        
        // Ações específicas por página
        switch(page) {
            case 'list':
                if (!this.isLoggedIn) {
                    this.showPage('login');
                    return;
                }
                this.carregarLista();
                break;
            case 'register':
                if (!this.isLoggedIn) {
                    this.showPage('login');
                    return;
                }
                if (this.editingId) {
                    this.carregarParaEdicao();
                } else {
                    this.limparFormulario();
                }
                break;
            case 'login':
                this.limparAlerts();
                break;
            case 'registerUser':
                this.limparAlerts();
                // Limpar campos de registro
                if (document.getElementById('registerEmail')) {
                    document.getElementById('registerEmail').value = '';
                }
                if (document.getElementById('registerPassword')) {
                    document.getElementById('registerPassword').value = '';
                }
                if (document.getElementById('registerConfirmPassword')) {
                    document.getElementById('registerConfirmPassword').value = '';
                }
                break;
        }
    }
    
    // Login corrigido
    fazerLogin(email, senha) {
        // Buscar usuário no localStorage
        const usuariosRegistrados = JSON.parse(localStorage.getItem('usuariosRegistrados')) || [];
        
        // Para demonstração, também aceitamos admin/admin
        if (email === 'admin' && senha === 'admin') {
            this.isLoggedIn = true;
            this.showAlert('loginAlert', 'Login de administrador realizado com sucesso!', 'success');
            setTimeout(() => {
                this.showPage('list');
            }, 1000);
            return;
        }
        
        // Verificar se é um usuário registrado
        const usuario = usuariosRegistrados.find(u => u.email === email && u.senha === senha);
        
        if (usuario) {
            this.isLoggedIn = true;
            this.showAlert('loginAlert', 'Login realizado com sucesso!', 'success');
            setTimeout(() => {
                this.showPage('list');
            }, 1000);
        } else {
            this.showAlert('loginAlert', 'E-mail ou senha inválidos.', 'error');
        }
    }
    
    // Registrar novo usuário
    registrarUsuario(email, senha, confirmarSenha) {
        // Validar campos
        if (!email || !senha || !confirmarSenha) {
            this.showAlert('registerAlert', 'Por favor, preencha todos os campos.', 'error');
            return false;
        }
        
        if (senha !== confirmarSenha) {
            this.showAlert('registerAlert', 'As senhas não coincidem.', 'error');
            return false;
        }
        
        if (senha.length < 6) {
            this.showAlert('registerAlert', 'A senha deve ter pelo menos 6 caracteres.', 'error');
            return false;
        }
        
        if (!email.includes('@') || !email.includes('.')) {
            this.showAlert('registerAlert', 'Por favor, insira um e-mail válido.', 'error');
            return false;
        }
        
        // Buscar usuários registrados
        let usuariosRegistrados = JSON.parse(localStorage.getItem('usuariosRegistrados')) || [];
        
        // Verificar se e-mail já existe
        if (usuariosRegistrados.some(u => u.email === email)) {
            this.showAlert('registerAlert', 'Este e-mail já está cadastrado.', 'error');
            return false;
        }
        
        // Criar novo usuário
        const novoUsuario = {
            id: Date.now(),
            email: email,
            senha: senha, // Em um sistema real, isso seria criptografado
            dataRegistro: new Date().toISOString(),
            tipo: 'usuario'
        };
        
        // Salvar usuário
        usuariosRegistrados.push(novoUsuario);
        localStorage.setItem('usuariosRegistrados', JSON.stringify(usuariosRegistrados));
        
        this.showAlert('registerAlert', 'Conta criada com sucesso! Agora faça login.', 'success');
        
        return true;
    }
    
    // Inicializar admin padrão
    inicializarAdminPadrao() {
        let usuariosRegistrados = JSON.parse(localStorage.getItem('usuariosRegistrados')) || [];
        
        // Verificar se já existe o admin
        const adminExiste = usuariosRegistrados.some(u => u.email === 'admin@admin.com');
        
        if (!adminExiste) {
            usuariosRegistrados.push({
                id: 1,
                email: 'admin@admin.com',
                senha: 'admin123',
                dataRegistro: new Date().toISOString(),
                tipo: 'admin'
            });
            localStorage.setItem('usuariosRegistrados', JSON.stringify(usuariosRegistrados));
        }
    }
    
    // Adicionar usuário de demonstração
    adicionarUsuarioDemo() {
        let usuariosRegistrados = JSON.parse(localStorage.getItem('usuariosRegistrados')) || [];
        
        const demoExiste = usuariosRegistrados.some(u => u.email === 'demo@demo.com');
        
        if (!demoExiste) {
            usuariosRegistrados.push({
                id: 2,
                email: 'demo@demo.com',
                senha: 'demo123',
                dataRegistro: new Date().toISOString(),
                tipo: 'usuario'
            });
            localStorage.setItem('usuariosRegistrados', JSON.stringify(usuariosRegistrados));
        }
    }
    
    logout() {
        this.isLoggedIn = false;
        this.showPage('login');
        this.showAlert('loginAlert', 'Você saiu do sistema.', 'success');
    }
    
    // Configurar tipo de cadastro
    setTipoCadastro(tipo) {
        this.tipoCadastro = tipo;
        
        // Atualizar tabs
        document.querySelectorAll('.nav-tab').forEach(tab => tab.classList.remove('active'));
        event.target.classList.add('active');
        
        // Atualizar formulários
        document.querySelectorAll('.form-container').forEach(form => form.classList.remove('active'));
        document.getElementById(`form${tipo}`).classList.add('active');
        
        // Atualizar título
        const titles = {
            'PF': this.editingId ? 'Editar Pessoa Física' : 'Cadastro de Pessoa Física',
            'PJ': this.editingId ? 'Editar Pessoa Jurídica' : 'Cadastro de Pessoa Jurídica'
        };
        document.getElementById('pageTitle').textContent = titles[tipo];
        document.getElementById('pageSubtitle').textContent = this.editingId ? 
            'Atualize os dados abaixo' : 'Preencha os dados abaixo';
        
        // Atualizar texto do botão
        const btnText = this.editingId ? 'Atualizar' : 'Cadastrar';
        document.getElementById(`submitBtn${tipo}`).textContent = `${btnText} ${tipo === 'PF' ? 'Pessoa Física' : 'Pessoa Jurídica'}`;
    }
    
    // Salvar cadastro
    salvarCadastro(e) {
        e.preventDefault();
        
        const tipo = this.tipoCadastro;
        
        // Validações básicas
        if (!this.validarFormulario(tipo)) {
            return;
        }
        
        if (tipo === 'PF') {
            this.salvarPF();
        } else {
            this.salvarPJ();
        }
    }
    
    salvarPF() {
        const dados = {
            id: this.editingId || Date.now(),
            tipo: 'PF',
            nome: document.getElementById('nome').value.trim(),
            cpf: this.formatarCPF(document.getElementById('cpf').value),
            rg: document.getElementById('rg').value.trim(),
            dataNascimento: document.getElementById('dataNascimento').value,
            genero: document.getElementById('genero').value,
            email: document.getElementById('emailPF').value.trim(),
            whatsapp: document.getElementById('whatsapp').value,
            telefone: document.getElementById('telefone').value,
            uf: document.getElementById('uf').value,
            cidade: document.getElementById('cidade').value,
            bairro: document.getElementById('bairro').value.trim(),
            logradouro: document.getElementById('logradouro').value.trim(),
            numero: document.getElementById('numero').value.trim(),
            complemento: document.getElementById('complemento').value.trim(),
            status: document.getElementById('statusPF').value,
            dataCadastro: this.editingId ? 
                (this.usuarios.find(u => u.id === this.editingId)?.dataCadastro || new Date().toISOString()) : 
                new Date().toISOString(),
            ultimoAcesso: new Date().toISOString(),
            ultimaMensalidadePaga: this.editingId ? 
                (this.usuarios.find(u => u.id === this.editingId)?.ultimaMensalidadePaga || null) : 
                null
        };
        
        // Verificar se CPF já existe (apenas para novos cadastros)
        if (!this.editingId) {
            const cpfExistente = this.usuarios.find(u => u.cpf === dados.cpf);
            if (cpfExistente) {
                this.showAlert('formAlert', 'CPF já cadastrado no sistema.', 'error');
                return;
            }
            
            const emailExistente = this.usuarios.find(u => u.email === dados.email) || 
                                  this.empresas.find(e => e.email === dados.email);
            if (emailExistente) {
                this.showAlert('formAlert', 'E-mail já cadastrado no sistema.', 'error');
                return;
            }
        }
        
        if (this.editingId) {
            const index = this.usuarios.findIndex(u => u.id === this.editingId);
            if (index !== -1) {
                this.usuarios[index] = dados;
            }
        } else {
            this.usuarios.push(dados);
        }
        
        this.salvarNoStorage();
        this.finalizarCadastro();
    }
    
    salvarPJ() {
        const dados = {
            id: this.editingId || Date.now(),
            tipo: 'PJ',
            razaoSocial: document.getElementById('razaoSocial').value.trim(),
            nomeFantasia: document.getElementById('nomeFantasia').value.trim(),
            cnpj: this.formatarCNPJ(document.getElementById('cnpj').value),
            inscricaoEstadual: document.getElementById('inscricaoEstadual').value.trim(),
            ramoAtividade: document.getElementById('ramoAtividade').value,
            anoFundacao: document.getElementById('anoFundacao').value,
            email: document.getElementById('emailPJ').value.trim(),
            telefone: document.getElementById('telefonePJ').value,
            whatsapp: document.getElementById('whatsappPJ').value,
            site: document.getElementById('site').value.trim(),
            uf: document.getElementById('ufPJ').value,
            cidade: document.getElementById('cidadePJ').value,
            bairro: document.getElementById('bairroPJ').value.trim(),
            logradouro: document.getElementById('logradouroPJ').value.trim(),
            numero: document.getElementById('numeroPJ').value.trim(),
            complemento: document.getElementById('complementoPJ').value.trim(),
            responsavel: {
                nome: document.getElementById('responsavelNome').value.trim(),
                cpf: this.formatarCPF(document.getElementById('responsavelCPF').value),
                cargo: document.getElementById('responsavelCargo').value.trim(),
                email: document.getElementById('responsavelEmail').value.trim()
            },
            status: document.getElementById('statusPJ').value,
            dataCadastro: this.editingId ? 
                (this.empresas.find(e => e.id === this.editingId)?.dataCadastro || new Date().toISOString()) : 
                new Date().toISOString(),
            ultimoAcesso: new Date().toISOString(),
            ultimaMensalidadePaga: this.editingId ? 
                (this.empresas.find(e => e.id === this.editingId)?.ultimaMensalidadePaga || null) : 
                null
        };
        
        // Verificar se CNPJ já existe (apenas para novos cadastros)
        if (!this.editingId) {
            const cnpjExistente = this.empresas.find(e => e.cnpj === dados.cnpj);
            if (cnpjExistente) {
                this.showAlert('formAlert', 'CNPJ já cadastrado no sistema.', 'error');
                return;
            }
            
            const emailExistente = this.empresas.find(e => e.email === dados.email) || 
                                  this.usuarios.find(u => u.email === dados.email);
            if (emailExistente) {
                this.showAlert('formAlert', 'E-mail já cadastrado no sistema.', 'error');
                return;
            }
        }
        
        if (this.editingId) {
            const index = this.empresas.findIndex(e => e.id === this.editingId);
            if (index !== -1) {
                this.empresas[index] = dados;
            }
        } else {
            this.empresas.push(dados);
        }
        
        this.salvarNoStorage();
        this.finalizarCadastro();
    }
    
    finalizarCadastro() {
        const message = this.editingId ? 'Cadastro atualizado com sucesso!' : 'Cadastro realizado com sucesso!';
        this.showAlert('formAlert', message, 'success');
        
        setTimeout(() => {
            this.editingId = null;
            this.showPage('list');
        }, 1500);
    }
    
    // Lista de cadastros
    carregarLista() {
        const tbody = document.getElementById('tableBody');
        let html = '';
        
        // PF
        this.usuarios.forEach(user => {
            html += this.criarLinhaTabela(user);
        });
        
        // PJ
        this.empresas.forEach(empresa => {
            html += this.criarLinhaTabela(empresa);
        });
        
        tbody.innerHTML = html || '<tr><td colspan="6" style="text-align: center; padding: 30px;">Nenhum cadastro encontrado</td></tr>';
        
        // Atualizar contadores
        document.getElementById('totalCadastros').textContent = this.usuarios.length + this.empresas.length;
        document.getElementById('totalPF').textContent = this.usuarios.length;
        document.getElementById('totalPJ').textContent = this.empresas.length;
    }
    
    criarLinhaTabela(item) {
        const situacao = this.calcularSituacaoFinanceira(item.ultimaMensalidadePaga);
        const nome = item.tipo === 'PF' ? item.nome : item.razaoSocial;
        const documento = item.tipo === 'PF' ? this.formatarCPF(item.cpf) : this.formatarCNPJ(item.cnpj);
        
        return `
            <tr>
                <td>${nome}</td>
                <td><span class="badge">${item.tipo}</span></td>
                <td>${documento}</td>
                <td><span class="status ${item.status.toLowerCase()}">${item.status}</span></td>
                <td><span class="situacao ${situacao.toLowerCase()}">${situacao}</span></td>
                <td>
                    <button class="btn-visualizar btn-small" onclick="sistema.visualizar(${item.id}, '${item.tipo}')">👁️ Visualizar</button>
                    <button class="btn-editar btn-small" onclick="sistema.editar(${item.id}, '${item.tipo}')">✏️ Editar</button>
                    <button class="btn-excluir btn-small" onclick="sistema.excluir(${item.id}, '${item.tipo}')">🗑️ Excluir</button>
                </td>
            </tr>
        `;
    }
    
    // CRUD Operations
    visualizar(id, tipo) {
        const item = tipo === 'PF' 
            ? this.usuarios.find(u => u.id === id)
            : this.empresas.find(e => e.id === id);
        
        if (!item) {
            this.showAlert('listAlert', 'Cadastro não encontrado.', 'error');
            return;
        }
        
        this.currentCadastro = { ...item, tipo };
        this.abrirModal(item, tipo);
    }
    
    editar(id, tipo) {
        this.editingId = id;
        this.tipoCadastro = tipo;
        this.showPage('register');
    }
    
    excluir(id, tipo) {
        if (!confirm('Tem certeza que deseja excluir este cadastro? Esta ação não pode ser desfeita.')) {
            return;
        }
        
        let excluido = false;
        if (tipo === 'PF') {
            const index = this.usuarios.findIndex(u => u.id === id);
            if (index !== -1) {
                this.usuarios.splice(index, 1);
                excluido = true;
            }
        } else {
            const index = this.empresas.findIndex(e => e.id === id);
            if (index !== -1) {
                this.empresas.splice(index, 1);
                excluido = true;
            }
        }
        
        if (excluido) {
            this.salvarNoStorage();
            this.carregarLista();
            this.showAlert('listAlert', 'Cadastro excluído com sucesso!', 'success');
        } else {
            this.showAlert('listAlert', 'Cadastro não encontrado.', 'error');
        }
    }
    
    // Modal
    abrirModal(item, tipo) {
        const modalBody = document.getElementById('modalBody');
        let content = '';
        
        if (tipo === 'PF') {
            content = this.criarConteudoModalPF(item);
        } else {
            content = this.criarConteudoModalPJ(item);
        }
        
        modalBody.innerHTML = content;
        document.getElementById('modalTitle').textContent = `Detalhes do Cadastro - ${tipo}`;
        document.getElementById('viewModal').classList.add('active');
    }
    
    criarConteudoModalPF(pf) {
        const nascimento = pf.dataNascimento ? new Date(pf.dataNascimento).toLocaleDateString('pt-BR') : 'Não informada';
        const situacao = this.calcularSituacaoFinanceira(pf.ultimaMensalidadePaga);
        
        return `
            <div class="modal-section">
                <h3>Dados Pessoais</h3>
                <p><strong>Nome:</strong> ${pf.nome}</p>
                <p><strong>CPF:</strong> ${this.formatarCPF(pf.cpf)}</p>
                <p><strong>RG:</strong> ${pf.rg || 'Não informado'}</p>
                <p><strong>Data Nascimento:</strong> ${nascimento}</p>
                <p><strong>Gênero:</strong> ${pf.genero || 'Não informado'}</p>
                <p><strong>Status:</strong> ${pf.status}</p>
            </div>
            <div class="modal-section">
                <h3>Contato</h3>
                <p><strong>E-mail:</strong> ${pf.email}</p>
                <p><strong>WhatsApp:</strong> ${pf.whatsapp}</p>
                <p><strong>Telefone:</strong> ${pf.telefone || 'Não informado'}</p>
            </div>
            <div class="modal-section">
                <h3>Endereço</h3>
                <p><strong>Endereço:</strong> ${pf.logradouro}, ${pf.numero}</p>
                <p><strong>Complemento:</strong> ${pf.complemento || 'Não informado'}</p>
                <p><strong>Bairro:</strong> ${pf.bairro}</p>
                <p><strong>Cidade:</strong> ${pf.cidade} - ${pf.uf}</p>
            </div>
            <div class="modal-section">
                <h3>Informações do Sistema</h3>
                <p><strong>Situação Financeira:</strong> ${situacao}</p>
                <p><strong>Data do Cadastro:</strong> ${new Date(pf.dataCadastro).toLocaleDateString('pt-BR')}</p>
                <p><strong>Último Acesso:</strong> ${new Date(pf.ultimoAcesso).toLocaleDateString('pt-BR')}</p>
            </div>
        `;
    }
    
    criarConteudoModalPJ(pj) {
        const situacao = this.calcularSituacaoFinanceira(pj.ultimaMensalidadePaga);
        
        return `
            <div class="modal-section">
                <h3>Dados da Empresa</h3>
                <p><strong>Razão Social:</strong> ${pj.razaoSocial}</p>
                <p><strong>Nome Fantasia:</strong> ${pj.nomeFantasia || 'Não informado'}</p>
                <p><strong>CNPJ:</strong> ${this.formatarCNPJ(pj.cnpj)}</p>
                <p><strong>Inscrição Estadual:</strong> ${pj.inscricaoEstadual || 'Não informada'}</p>
                <p><strong>Ramo:</strong> ${pj.ramoAtividade || 'Não informado'}</p>
                <p><strong>Ano Fundação:</strong> ${pj.anoFundacao || 'Não informado'}</p>
                <p><strong>Status:</strong> ${pj.status}</p>
            </div>
            <div class="modal-section">
                <h3>Responsável</h3>
                <p><strong>Nome:</strong> ${pj.responsavel.nome}</p>
                <p><strong>CPF:</strong> ${this.formatarCPF(pj.responsavel.cpf)}</p>
                <p><strong>Cargo:</strong> ${pj.responsavel.cargo || 'Não informado'}</p>
                <p><strong>E-mail:</strong> ${pj.responsavel.email || 'Não informado'}</p>
            </div>
            <div class="modal-section">
                <h3>Contato da Empresa</h3>
                <p><strong>E-mail:</strong> ${pj.email}</p>
                <p><strong>Telefone:</strong> ${pj.telefone}</p>
                <p><strong>WhatsApp:</strong> ${pj.whatsapp || 'Não informado'}</p>
                <p><strong>Site:</strong> ${pj.site || 'Não informado'}</p>
            </div>
            <div class="modal-section">
                <h3>Endereço</h3>
                <p><strong>Endereço:</strong> ${pj.logradouro}, ${pj.numero}</p>
                <p><strong>Complemento:</strong> ${pj.complemento || 'Não informado'}</p>
                <p><strong>Bairro:</strong> ${pj.bairro}</p>
                <p><strong>Cidade:</strong> ${pj.cidade} - ${pj.uf}</p>
            </div>
            <div class="modal-section">
                <h3>Informações do Sistema</h3>
                <p><strong>Situação Financeira:</strong> ${situacao}</p>
                <p><strong>Data do Cadastro:</strong> ${new Date(pj.dataCadastro).toLocaleDateString('pt-BR')}</p>
            </div>
        `;
    }
    
    closeModal() {
        document.getElementById('viewModal').classList.remove('active');
    }
    
    editCurrent() {
        if (this.currentCadastro) {
            this.closeModal();
            this.editar(this.currentCadastro.id, this.currentCadastro.tipo);
        }
    }
    
    // Busca
    searchCadastros() {
        const term = document.getElementById('searchInput').value.toLowerCase();
        const rows = document.querySelectorAll('#tableBody tr');
        
        rows.forEach(row => {
            if (row.cells) {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(term) ? '' : 'none';
            }
        });
    }
    
    // Formulário
    carregarParaEdicao() {
        const item = this.tipoCadastro === 'PF'
            ? this.usuarios.find(u => u.id === this.editingId)
            : this.empresas.find(e => e.id === this.editingId);
        
        if (!item) {
            this.showAlert('formAlert', 'Cadastro não encontrado', 'error');
            this.showPage('list');
            return;
        }
        
        this.setTipoCadastro(this.tipoCadastro);
        
        if (this.tipoCadastro === 'PF') {
            this.preencherFormPF(item);
        } else {
            this.preencherFormPJ(item);
        }
    }
    
    preencherFormPF(pf) {
        const campos = [
            { id: 'nome', value: pf.nome },
            { id: 'cpf', value: this.formatarCPF(pf.cpf) },
            { id: 'rg', value: pf.rg },
            { id: 'dataNascimento', value: pf.dataNascimento },
            { id: 'genero', value: pf.genero },
            { id: 'emailPF', value: pf.email },
            { id: 'whatsapp', value: pf.whatsapp },
            { id: 'telefone', value: pf.telefone },
            { id: 'bairro', value: pf.bairro },
            { id: 'logradouro', value: pf.logradouro },
            { id: 'numero', value: pf.numero },
            { id: 'complemento', value: pf.complemento },
            { id: 'statusPF', value: pf.status }
        ];
        
        campos.forEach(campo => {
            const el = document.getElementById(campo.id);
            if (el) el.value = campo.value || '';
        });
        
        setTimeout(() => {
            if (pf.uf) {
                const ufSelect = document.getElementById('uf');
                const cidadeSelect = document.getElementById('cidade');
                ufSelect.value = pf.uf;
                this.carregarCidades('uf', 'cidade');
                setTimeout(() => {
                    cidadeSelect.value = pf.cidade;
                }, 100);
            }
        }, 100);
    }
    
    preencherFormPJ(pj) {
        const campos = [
            { id: 'razaoSocial', value: pj.razaoSocial },
            { id: 'nomeFantasia', value: pj.nomeFantasia },
            { id: 'cnpj', value: this.formatarCNPJ(pj.cnpj) },
            { id: 'inscricaoEstadual', value: pj.inscricaoEstadual },
            { id: 'ramoAtividade', value: pj.ramoAtividade },
            { id: 'anoFundacao', value: pj.anoFundacao },
            { id: 'emailPJ', value: pj.email },
            { id: 'telefonePJ', value: pj.telefone },
            { id: 'whatsappPJ', value: pj.whatsapp },
            { id: 'site', value: pj.site },
            { id: 'bairroPJ', value: pj.bairro },
            { id: 'logradouroPJ', value: pj.logradouro },
            { id: 'numeroPJ', value: pj.numero },
            { id: 'complementoPJ', value: pj.complemento },
            { id: 'responsavelNome', value: pj.responsavel?.nome },
            { id: 'responsavelCPF', value: this.formatarCPF(pj.responsavel?.cpf) },
            { id: 'responsavelCargo', value: pj.responsavel?.cargo },
            { id: 'responsavelEmail', value: pj.responsavel?.email },
            { id: 'statusPJ', value: pj.status }
        ];
        
        campos.forEach(campo => {
            const el = document.getElementById(campo.id);
            if (el) el.value = campo.value || '';
        });
        
        setTimeout(() => {
            if (pj.uf) {
                const ufSelect = document.getElementById('ufPJ');
                const cidadeSelect = document.getElementById('cidadePJ');
                ufSelect.value = pj.uf;
                this.carregarCidades('ufPJ', 'cidadePJ');
                setTimeout(() => {
                    cidadeSelect.value = pj.cidade;
                }, 100);
            }
        }, 100);
    }
    
    limparFormulario() {
        const form = document.querySelector('.form-container.active');
        if (form) {
            form.reset();
            document.getElementById('statusPF').value = 'Ativo';
            document.getElementById('statusPJ').value = 'Ativo';
        }
        this.editingId = null;
        this.showAlert('formAlert', 'Formulário limpo com sucesso.', 'success');
    }
    
    voltarParaLista() {
        this.editingId = null;
        this.showPage('list');
    }
    
    // Validações
    validarFormulario(tipo) {
        let valido = true;
        const mensagens = [];
        
        if (tipo === 'PF') {
            // Validação de CPF
            const cpf = document.getElementById('cpf').value.replace(/\D/g, '');
            if (cpf.length !== 11) {
                mensagens.push('CPF inválido. Deve conter 11 dígitos.');
                valido = false;
            }
            
            // Validação de data
            const dataNascimento = document.getElementById('dataNascimento').value;
            if (!dataNascimento) {
                mensagens.push('Data de nascimento é obrigatória.');
                valido = false;
            }
        } else {
            // Validação de CNPJ
            const cnpj = document.getElementById('cnpj').value.replace(/\D/g, '');
            if (cnpj.length !== 14) {
                mensagens.push('CNPJ inválido. Deve conter 14 dígitos.');
                valido = false;
            }
            
            // Validação de CPF do responsável
            const cpfResp = document.getElementById('responsavelCPF').value.replace(/\D/g, '');
            if (cpfResp.length !== 11) {
                mensagens.push('CPF do responsável inválido.');
                valido = false;
            }
        }
        
        // Validação de e-mail
        const emailField = tipo === 'PF' ? 'emailPF' : 'emailPJ';
        const email = document.getElementById(emailField).value;
        if (!email || !email.includes('@')) {
            mensagens.push('E-mail inválido.');
            valido = false;
        }
        
        if (!valido) {
            this.showAlert('formAlert', mensagens.join(' '), 'error');
        }
        
        return valido;
    }
    
    // Local Storage
    inicializarDados() {
        try {
            this.usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
            this.empresas = JSON.parse(localStorage.getItem('empresas')) || [];
            
        } catch (e) {
            console.error('Erro ao carregar dados:', e);
            this.usuarios = [];
            this.empresas = [];
        }
    }
    
    salvarNoStorage() {
        try {
            localStorage.setItem('usuarios', JSON.stringify(this.usuarios));
            localStorage.setItem('empresas', JSON.stringify(this.empresas));
        } catch (e) {
            console.error('Erro ao salvar dados:', e);
            this.showAlert('formAlert', 'Erro ao salvar dados. Verifique o espaço disponível.', 'error');
        }
    }
    
    // Utilitários
    formatarCPF(cpf) {
        if (!cpf) return '';
        cpf = cpf.toString().replace(/\D/g, '');
        if (cpf.length !== 11) return cpf;
        return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    }
    
    formatarCNPJ(cnpj) {
        if (!cnpj) return '';
        cnpj = cnpj.toString().replace(/\D/g, '');
        if (cnpj.length !== 14) return cnpj;
        return cnpj.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
    }
    
    calcularSituacaoFinanceira(ultimaMensalidadePaga) {
        if (!ultimaMensalidadePaga) return "Inadimplente";
        try {
            const [ano, mes] = ultimaMensalidadePaga.split("-").map(Number);
            const fimDoMesPago = new Date(ano, mes, 0);
            const hoje = new Date();
            fimDoMesPago.setHours(23,59,59,999);
            return hoje <= fimDoMesPago ? "Adimplente" : "Inadimplente";
        } catch (e) {
            return "Inadimplente";
        }
    }
    
    // UF e Cidades
    carregarUFs() {
        const ufs = {
            "AC": "Acre", "AL": "Alagoas", "AP": "Amapá", "AM": "Amazonas",
            "BA": "Bahia", "CE": "Ceará", "DF": "Distrito Federal", "ES": "Espírito Santo",
            "GO": "Goiás", "MA": "Maranhão", "MT": "Mato Grosso", "MS": "Mato Grosso do Sul",
            "MG": "Minas Gerais", "PA": "Pará", "PB": "Paraíba", "PR": "Paraná",
            "PE": "Pernambuco", "PI": "Piauí", "RJ": "Rio de Janeiro", "RN": "Rio Grande do Norte",
            "RS": "Rio Grande do Sul", "RO": "Rondônia", "RR": "Roraima", "SC": "Santa Catarina",
            "SP": "São Paulo", "SE": "Sergipe", "TO": "Tocantins"
        };
        
        const selects = ['uf', 'ufPJ'];
        selects.forEach(selectId => {
            const select = document.getElementById(selectId);
            if (select) {
                select.innerHTML = '<option value="">Selecione o estado</option>';
                Object.entries(ufs).forEach(([sigla, nome]) => {
                    select.innerHTML += `<option value="${sigla}">${sigla} - ${nome}</option>`;
                });
            }
        });
    }
    
    carregarCidadesPF() {
        this.carregarCidades('uf', 'cidade');
    }
    
    carregarCidadesPJ() {
        this.carregarCidades('ufPJ', 'cidadePJ');
    }
    
    carregarCidades(ufSelectId, cidadeSelectId) {
        const uf = document.getElementById(ufSelectId).value;
        const cidadeSelect = document.getElementById(cidadeSelectId);
        
        if (!uf) {
            cidadeSelect.innerHTML = '<option value="">Primeiro selecione o estado</option>';
            cidadeSelect.disabled = true;
            return;
        }
        
        // Lista de cidades por estado (simplificada)
        const cidadesPorUf = {
            "MA": ["São Luís", "Imperatriz", "São José de Ribamar", "Timon", "Caxias", "Codó", "Balsas"],
            "SP": ["São Paulo", "Campinas", "Santos", "São Bernardo do Campo", "São José dos Campos", "Ribeirão Preto", "Sorocaba"],
            "RJ": ["Rio de Janeiro", "Niterói", "São Gonçalo", "Duque de Caxias", "Nova Iguaçu", "Belford Roxo"],
            "PE": ["Recife", "Caruaru", "Petrolina", "Jaboatão dos Guararapes", "Olinda", "Paulista"],
            "MG": ["Belo Horizonte", "Uberlândia", "Contagem", "Juiz de Fora", "Betim", "Montes Claros"],
            "PR": ["Curitiba", "Londrina", "Maringá", "Ponta Grossa", "Cascavel", "Foz do Iguaçu"],
            "RS": ["Porto Alegre", "Caxias do Sul", "Pelotas", "Canoas", "Santa Maria", "Gravataí"],
            "BA": ["Salvador", "Feira de Santana", "Vitória da Conquista", "Camaçari", "Juazeiro", "Itabuna"],
            "CE": ["Fortaleza", "Juazeiro do Norte", "Sobral", "Crato", "Maracanaú", "Caucaia"],
            "GO": ["Goiânia", "Anápolis", "Aparecida de Goiânia", "Rio Verde", "Luziânia", "Catalão"]
        };
        
        const cidades = cidadesPorUf[uf] || ["Capital"];
        cidadeSelect.innerHTML = '<option value="">Selecione a cidade</option>';
        cidades.forEach(cidade => {
            cidadeSelect.innerHTML += `<option value="${cidade}">${cidade}</option>`;
        });
        cidadeSelect.disabled = false;
    }
    
    // Alertas
    showAlert(alertId, message, type) {
        const alert = document.getElementById(alertId);
        if (!alert) return;
        
        alert.textContent = message;
        alert.className = `alert show alert-${type}`;
        
        setTimeout(() => {
            alert.classList.remove('show');
        }, 5000);
    }
    
    limparAlerts() {
        document.querySelectorAll('.alert').forEach(alert => {
            alert.classList.remove('show');
        });
    }
    
    // Eventos
    bindEvents() {
        // Login
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const senha = document.getElementById('loginPassword').value;
            this.fazerLogin(email, senha);
        });
        
        // Registro de novo usuário
        document.getElementById('registerUserForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('registerEmail').value;
            const senha = document.getElementById('registerPassword').value;
            const confirmarSenha = document.getElementById('registerConfirmPassword').value;
            
            if (this.registrarUsuario(email, senha, confirmarSenha)) {
                // Após registrar com sucesso, voltar para login
                setTimeout(() => {
                    this.showPage('login');
                }, 2000);
            }
        });
        
        // Formulários
        document.getElementById('formPF').addEventListener('submit', (e) => this.salvarCadastro(e));
        document.getElementById('formPJ').addEventListener('submit', (e) => this.salvarCadastro(e));
        
        // Limpar formulário ao mudar de tab
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                if (!this.editingId) {
                    this.limparFormulario();
                }
            });
        });
    }
    
    aplicarMascaras() {
        // CPF
        document.querySelectorAll('input[id*="cpf"], input[id*="CPF"]').forEach(input => {
            input.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length > 11) value = value.substring(0, 11);
                
                value = value.replace(/(\d{3})(\d)/, '$1.$2');
                value = value.replace(/(\d{3})(\d)/, '$1.$2');
                value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
                
                e.target.value = value;
            });
        });
        
        // CNPJ
        document.querySelectorAll('input[id*="cnpj"], input[id*="CNPJ"]').forEach(input => {
            input.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length > 14) value = value.substring(0, 14);
                
                value = value.replace(/^(\d{2})(\d)/, '$1.$2');
                value = value.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3');
                value = value.replace(/\.(\d{3})(\d)/, '.$1/$2');
                value = value.replace(/(\d{4})(\d)/, '$1-$2');
                
                e.target.value = value;
            });
        });
        
        // Telefone
        document.querySelectorAll('input[type="tel"]').forEach(input => {
            input.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                
                if (value.length > 11) value = value.substring(0, 11);
                
                if (value.length <= 10) {
                    value = value.replace(/(\d{2})(\d)/, '($1) $2');
                    value = value.replace(/(\d{4})(\d)/, '$1-$2');
                } else {
                    value = value.replace(/(\d{2})(\d)/, '($1) $2');
                    value = value.replace(/(\d{5})(\d)/, '$1-$2');
                }
                
                e.target.value = value;
            });
        });
    }
    
    // Recuperação de senha
    esqueciSenha() {
        document.getElementById('forgotPasswordModal').classList.add('active');
    }
    
    closeForgotPasswordModal() {
        document.getElementById('forgotPasswordModal').classList.remove('active');
    }
    
    enviarRecuperacao() {
        const email = document.getElementById('recoveryEmail').value;
        if (email && email.includes('@')) {
            alert(`Instruções de recuperação enviadas para: ${email}\n\n(Simulação - em um sistema real, você receberia um e-mail)`);
            this.closeForgotPasswordModal();
        } else {
            alert('Por favor, digite um e-mail válido.');
        }
    }
}

// Inicializar sistema
const sistema = new SistemaCadastro();

// Funções globais para chamadas do HTML
window.showPage = (page) => sistema.showPage(page);
window.setTipoCadastro = (tipo) => sistema.setTipoCadastro(tipo);
window.salvarCadastro = (e) => sistema.salvarCadastro(e);
window.limparFormulario = () => sistema.limparFormulario();
window.voltarParaLista = () => sistema.voltarParaLista();
window.searchCadastros = () => sistema.searchCadastros();
window.logout = () => sistema.logout();
window.closeModal = () => sistema.closeModal();
window.editCurrent = () => sistema.editCurrent();
window.togglePassword = (id) => {
    const input = document.getElementById(id);
    input.type = input.type === 'password' ? 'text' : 'password';
};
window.carregarCidadesPF = () => sistema.carregarCidadesPF();
window.carregarCidadesPJ = () => sistema.carregarCidadesPJ();
window.esqueciSenha = () => sistema.esqueciSenha();
window.closeForgotPasswordModal = () => sistema.closeForgotPasswordModal();
window.enviarRecuperacao = () => sistema.enviarRecuperacao();