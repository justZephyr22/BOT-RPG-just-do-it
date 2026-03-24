const { default: makeWASocket, useMultiFileAuthState } = require("@whiskeysockets/baileys")
const qrcode = require("qrcode-terminal")

async function startBot() {
  console.log("🚀 Iniciando bot...")

  const { state, saveCreds } = await useMultiFileAuthState("session")

  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: true
  })

  sock.ev.on("creds.update", saveCreds)

  sock.ev.on("connection.update", (update) => {
    const { connection } = update

    if (connection === "open") {
      console.log("✅ Conectado ao WhatsApp!")
    }

    if (connection === "close") {
      console.log("🔁 Reconectando...")
      startBot()
    }
  })

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0]
    if (!msg.message) return

    const text = msg.message.conversation || msg.message.extendedTextMessage?.text
    if (!text) return

    let resposta = ""

    if (text.toLowerCase() === "start") {
      resposta = "🧙 Você acorda em uma floresta... esquerda ou direita?"
    } else if (text.toLowerCase().includes("esquerda")) {
      resposta = "🌲 Um goblin aparece! lutar ou fugir?"
    } else if (text.toLowerCase().includes("direita")) {
      resposta = "🏰 Um castelo abandonado surge..."
    } else {
      resposta = "Digite 'start' para jogar."
    }

    await sock.sendMessage(msg.key.remoteJid, { text: resposta })
  })
}

startBot()
