import pg from 'pg';
import promptSync from 'prompt-sync';

const { Client } = pg;
const prompt = promptSync();

const client = new Client({
    host:     'localhost',
    port:     5432,
    user:     'postgres',
    password: 'root',
    database: 'Empresas_db'
});


// ─────────────────────────────────────────
// LISTAR ITENS
// ─────────────────────────────────────────
async function listarItens() {
    
    try {
        await client.connect();
        const resultado = await client.query(
            'SELECT * FROM produtos'
        );

        console.log('\n╔════════════════════════════════════════════════════╗');
        console.log('║         ⚗️  LOJA DE LIMPEZA                         ║');
        console.log('╚════════════════════════════════════════════════════╝\n');

        if (resultado.rows.length === 0) {
            console.log('A loja está vazia no momento.');
        } else {
            resultado.rows.forEach(produtos => {
                console.log(`[${produtos.id}] ${produtos.nome}`);
                console.log(`    Categoria: ${produtos.categoria} | Preço: R$ ${produtos.preco} | Quantidade: ${produtos.quantidade}`);
                console.log('    ─────────────────────────────────────────');
            });
            console.log(`\nTotal de itens: ${resultado.rows.length}`);
        }
    } catch (erro) {
        console.log('❌ Erro ao listar itens:', erro.message);
    } finally {
        await client.end();
    }
}

// ─────────────────────────────────────────
// CADASTRAR ITEM
// ─────────────────────────────────────────
async function cadastrarItem() {
   
    try {
        await client.connect();

        console.log('\n⚗️ CADASTRAR NOVO ITEM\n');
        const nome      = prompt('Nome do item: ');
        const preco     = prompt('Preço: ');
        const quantidade     = prompt('Quantidade: ');
        const categoria   = prompt('Categoria: ');

        if (!nome || !preco || !quantidade  || !categoria) {
            console.log('❌ Nome, preço , quantidade e categoria são obrigatórios.');
            return;
        }

        const resultado = await client.query(
            `INSERT INTO produtos (nome, preco, quantidade, categoria)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [nome, preco, quantidade, categoria]
        );

        console.log('\n✅ Item cadastrado com sucesso!');
        console.log(`   ID: ${resultado.rows[0].id} | ${resultado.rows[0].nome}`);

    } catch (erro) {
        console.log('❌ Erro ao cadastrar:', erro.message);
    } finally {
        await client.end();
    }
}

// ─────────────────────────────────────────
// ProdutosCategoria
// ─────────────────────────────────────────
async function produtosCategoria() {

    try {
        await client.connect();

        const categoriaDesejada = prompt("Digite a categoria que deseja\n1-Limpeza\n2-Limpeza_Físico\n0-Sair\nDigite:");

        let valor = 0;

        switch(categoriaDesejada){
            case 1: 
            valor = await client.query ('SELECT COUNT(*) AS total FROM produtos WHERE categoria = Limpeza');
            console.log("Valor total dos produtos",valor.rows[0].total);
            break;
            case 2:
            valor = await client.query ('SELECT COUNT(*) AS total FROM produtos WHERE categoria = Limpeza_Física');
            console.log("Valor total dos produtos",valorDois.rows[0].total);
            break;
            case 0: console.log('\n Até a próxima, cliente!\n');
            break;
        }
       
    } catch (erro) {
        console.log('❌ Erro ao atualizar:', erro.message);
    } finally {
        await client.end();
    }
}

// ─────────────────────────────────────────
// Saídas e Entradas
// ─────────────────────────────────────────
async function SaidaEntradaProdutos() {

    try {
        await client.connect();

        const lista = await client.query(
            'SELECT id, nome, tipo FROM itens ORDER BY nome'
        );

        console.log('\n🗑️  REMOVER ITEM\n');
        lista.rows.forEach(item => {
            console.log(`[${item.id}] ${item.nome} (${item.tipo})`);
        });

        console.log('');
        const id = prompt('ID do item a remover: ');

        const busca = await client.query(
            'SELECT nome FROM itens WHERE id = $1', [id]
        );

        if (busca.rows.length === 0) {
            console.log('❌ Item não encontrado.');
            return;
        }

        const confirmacao = prompt(
            `⚠️  Remover "${busca.rows[0].nome}"? (s/n): `
        );

        if (confirmacao.toLowerCase() !== 's') {
            console.log('Operação cancelada.');
            return;
        }

        await client.query('DELETE FROM itens WHERE id = $1', [id]);
        console.log(`\n✅ "${busca.rows[0].nome}" removido da loja.`);

    } catch (erro) {
        console.log('❌ Erro ao remover:', erro.message);
    } finally {
        await client.end();
    }
}

// ─────────────────────────────────────────
// MENU PRINCIPAL
// ─────────────────────────────────────────
async function menu() {
    let rodando = true;

    while (rodando) {
        console.log('\n╔════════════════════════════════════════════╗');
        console.log('║     ⚗️    LOJA DE LIMPEZA                    ║');
        console.log('╠═══════════════════════════════════════════════╣');
        console.log('║  1 - Ver itens da loja                        ║');
        console.log('║  2 - Cadastrar novo item                      ║');
        console.log('║  3 - VER valor total dos itens pela categoria ║');
        console.log('║  4 - Listar saída e entrada dos produtos      ║');
        console.log('║  0 - Sair                                     ║');
        console.log('╚════════════════════════════════════════╝');

        const opcao = prompt('\nEscolha uma opção: ');

        switch (opcao) {
            case '1': await listarItens();      break;
            case '2': await cadastrarItem();    break;
            case '3': await produtosCategoria(); break;
            case '4': await SaidaEntradaProdutos();      break;
            case '5': await Sair(); break; 
            case '0':
                rodando = false;
                console.log('\n Até a próxima, cliente!\n');
                break;
            default:
                console.log('❌ Opção inválida. Tente novamente.');
        }
    }
}

menu();