/*
---------------------------------------------------------------------------------------
Tentativa de responsividade - Atualiza a variável CSS com a largura atual do HTML
---------------------------------------------------------------------------------------
*/
function updateHtmlWidth() {
  const htmlWidth = document.documentElement.clientWidth
  document.documentElement.style.setProperty('--html-width', `${htmlWidth}px`)
}

window.addEventListener('load', updateHtmlWidth)
window.addEventListener('resize', updateHtmlWidth)

// Variáveis globais
const API_BASE_URL = 'http://127.0.0.1:5000'
let compradores = []

// Carregar dados iniciais
document.addEventListener('DOMContentLoaded', function () {
  carregarCompradores()
  carregarLinhas()
})

/*
---------------------------------------------------------------------------------------
Função para carregar compradores do servidor
---------------------------------------------------------------------------------------
*/
const carregarCompradores = async () => {
  try {
    let url = `${API_BASE_URL}/compradores`
    let response = await fetch(url, { method: 'get' })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    let data = await response.json()
    console.log('Compradores recebidos:', data)

    compradores = data.compradores || []
    atualizarSelectCompradores()
  } catch (error) {
    console.error('Error:', error)
    alert('Erro ao carregar compradores: ' + error.message)
  }
}

/*
---------------------------------------------------------------------------------------
Função para atualizar o select de compradores
---------------------------------------------------------------------------------------
*/
const atualizarSelectCompradores = () => {
  const select = document.getElementById('selectBuyer')
  // Limpa options exceto o primeiro
  while (select.options.length > 1) {
    select.remove(1)
  }

  // Adiciona os compradores
  compradores.forEach(comprador => {
    const option = document.createElement('option')
    option.value = comprador.id
    option.textContent = comprador.nome
    select.appendChild(option)
  })
}

/*
---------------------------------------------------------------------------------------
Função para criar uma tabela para um comprador
---------------------------------------------------------------------------------------
*/
const createTableForComprador = (compradorId, compradorNome) => {
  const container = document.getElementById('itemsContainer')

  // Verifica se já existe uma tabela para este comprador
  const existingTable = document.getElementById(`table-${compradorId}`)
  if (existingTable) {
    return existingTable
  }

  // Cria o container da tabela
  const tableContainer = document.createElement('div')
  tableContainer.className = 'table-container'
  tableContainer.id = `container-${compradorId}`

  // Cria o título do comprador
  const title = document.createElement('h3')
  title.textContent = `Comprador: ${compradorNome}`
  title.className = 'comprador-title'
  tableContainer.appendChild(title)

  // Cria a tabela
  const table = document.createElement('table')
  table.id = `table-${compradorId}`
  table.className = 'comprador-table'

  // Cria o cabeçalho da tabela
  const header = table.createTHead()
  const headerRow = header.insertRow()
  const headers = [
    'Cor/Código',
    'Espessura',
    'Quantidade',
    'Valor Unit.',
    'Total',
    'Excluir'
  ]

  headers.forEach(headerText => {
    const th = document.createElement('th')
    th.textContent = headerText
    headerRow.appendChild(th)
  })

  // Cria o corpo da tabela
  table.createTBody()

  tableContainer.appendChild(table)
  container.appendChild(tableContainer)

  return table
}

/*
---------------------------------------------------------------------------------------
Função para inserir items na tabela do comprador
---------------------------------------------------------------------------------------
*/
const insertList = (
  linhaId,
  compradorId,
  compradorNome,
  color,
  thickness,
  quantity,
  price
) => {
  const table = createTableForComprador(compradorId, compradorNome)
  const tbody = table.tBodies[0]
  const row = tbody.insertRow()
  row.setAttribute('data-linha-id', linhaId)

  const total = quantity * price
  const item = [
    color,
    thickness,
    quantity,
    `R$ ${parseFloat(price).toFixed(2)}`,
    `R$ ${total.toFixed(2)}`
  ]

  // Insere as células com os dados
  for (let i = 0; i < item.length; i++) {
    let cel = row.insertCell(i)
    cel.textContent = item[i]
  }

  // Insere o botão de excluir
  insertButton(row.insertCell(-1), linhaId)

  // Limpa os campos do formulário
  document.getElementById('newColor').value = ''
  document.getElementById('newQuantity').value = ''
  document.getElementById('newPrice').value = ''

  removeElement()
}

/*
---------------------------------------------------------------------------------------
Função para criar um botão close para cada item da lista
---------------------------------------------------------------------------------------
*/
const insertButton = (parent, linhaId) => {
  let button = document.createElement('button')
  button.textContent = 'X'
  button.className = 'delBtn'
  button.type = 'button'
  button.setAttribute('data-linha-id', linhaId)
  parent.appendChild(button)
}

/*
---------------------------------------------------------------------------------------
Função para carregar linhas do servidor
---------------------------------------------------------------------------------------
*/
const carregarLinhas = async () => {
  try {
    let url = `${API_BASE_URL}/linhas`
    let response = await fetch(url, { method: 'get' })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    let data = await response.json()
    console.log('Linhas recebidas:', data)

    // Limpa o container antes de adicionar novos dados
    const container = document.getElementById('itemsContainer')
    container.innerHTML = ''

    // Cria tabelas para cada linha
    data.linhas.forEach(linha => {
      insertList(
        linha.id,
        linha.comprador_id,
        linha.comprador,
        linha.cor,
        linha.espessura,
        linha.quantidade,
        linha.valor
      )
    })
  } catch (error) {
    console.error('Error:', error)
    alert('Erro ao carregar dados: ' + error.message)
  }
}

/*
---------------------------------------------------------------------------------------
Função para adicionar uma nova linha via API
---------------------------------------------------------------------------------------
*/

const postItem = async (
  inputBuyerId,
  inputColor,
  inputThickness,
  inputQuantity,
  inputPrice
) => {
  try {
    let url = `${API_BASE_URL}/linha`

    // Cria FormData em vez de JSON
    const formData = new FormData()
    formData.append('comprador_id', inputBuyerId)
    formData.append('cor', inputColor)
    formData.append('espessura', inputThickness)
    formData.append('quantidade', inputQuantity)
    formData.append('valor', inputPrice)

    const response = await fetch(url, {
      method: 'post',
      // NÃO definir Content-Type - o browser define automaticamente para FormData
      body: formData
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`
      )
    }

    const data = await response.json()
    console.log('Item adicionado:', data)
    return data
  } catch (error) {
    console.error('Error:', error)
    alert('Erro ao adicionar linha: ' + error.message)
    throw error
  }
}

/*
---------------------------------------------------------------------------------------
Função para deletar uma linha via API
---------------------------------------------------------------------------------------
*/
const deleteItem = async linhaId => {
  try {
    let url = `${API_BASE_URL}/linha?id=${linhaId}`

    const response = await fetch(url, {
      method: 'delete'
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Erro ao deletar item')
    }

    console.log('Item deletado:', data)
    return data
  } catch (error) {
    console.error('Error:', error)
    alert('Erro ao deletar linha: ' + error.message)
    throw error
  }
}

/*
---------------------------------------------------------------------------------------
Função para remover um item da lista
---------------------------------------------------------------------------------------
*/
const removeElement = () => {
  let close = document.getElementsByClassName('delBtn')

  for (let i = 0; i < close.length; i++) {
    close[i].onclick = function () {
      const linhaId = this.getAttribute('data-linha-id')
      const row = this.parentElement.parentElement
      const compradorId = row.parentElement.parentElement.id.replace(
        'container-',
        ''
      )

      if (confirm('Você tem certeza que deseja excluir esta linha?')) {
        deleteItem(linhaId)
          .then(() => {
            row.remove()

            // Verifica se a tabela ficou vazia e remove se necessário
            const table = document.getElementById(`table-${compradorId}`)
            if (table && table.tBodies[0].rows.length === 0) {
              const container = document.getElementById(
                `container-${compradorId}`
              )
              container.remove()
            }

            alert('Linha removida com sucesso!')
          })
          .catch(error => {
            alert('Erro ao remover linha: ' + error.message)
          })
      }
    }
  }
}

/*
---------------------------------------------------------------------------------------
Função para adicionar um novo item
---------------------------------------------------------------------------------------
*/
const newItem = async () => {
  let inputBuyerId = document.getElementById('selectBuyer').value
  let inputColor = document.getElementById('newColor').value.trim()
  let inputThickness = document.getElementById('newThickness').value
  let inputQuantity = document.getElementById('newQuantity').value
  let inputPrice = document.getElementById('newPrice').value

  if (inputBuyerId === '') {
    alert('Selecione um comprador!')
    return
  } else if (!inputColor || !inputThickness || !inputQuantity || !inputPrice) {
    alert('Todos os campos precisam ser preenchidos!')
    return
  }

  if (parseInt(inputQuantity) <= 0 || parseFloat(inputPrice) <= 0) {
    alert('Quantidade e valor devem ser maiores que zero!')
    return
  }

  try {
    // Adiciona no servidor
    const data = await postItem(
      inputBuyerId,
      inputColor,
      inputThickness,
      inputQuantity,
      inputPrice
    )

    console.log('🎯 Dados recebidos para inserir na tabela:', data)

    // Encontra o nome do comprador
    const comprador = compradores.find(c => c.id === parseInt(inputBuyerId))
    const compradorNome = comprador ? comprador.nome : 'N/A'

    // Insere na tabela
    insertList(
      data.id,
      data.comprador_id,
      compradorNome,
      data.cor,
      data.espessura,
      data.quantidade,
      data.valor
    )

    alert('Linha adicionada com sucesso!')
  } catch (error) {
    console.error('Erro ao adicionar item:', error)
  }
}

/*
---------------------------------------------------------------------------------------
Função para adicionar comprador
---------------------------------------------------------------------------------------
*/

const addComprador = async () => {
  const inputBuyerName = document.getElementById('newBuyerName').value.trim()

  if (inputBuyerName === '') {
    alert('Informe o nome do comprador!')
    return
  }

  try {
    let url = `${API_BASE_URL}/comprador`

    // Cria FormData em vez de JSON
    const formData = new FormData()
    formData.append('nome', inputBuyerName)

    const response = await fetch(url, {
      method: 'post',
      // NÃO definir Content-Type
      body: formData
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`
      )
    }

    const data = await response.json()
    console.log('Comprador adicionado:', data)

    // Recarrega a lista de compradores
    await carregarCompradores()

    // Limpa o campo
    document.getElementById('newBuyerName').value = ''

    alert('Comprador cadastrado com sucesso!')
  } catch (error) {
    console.error('Error:', error)
    alert('Erro ao cadastrar comprador: ' + error.message)
  }
}
