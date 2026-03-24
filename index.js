const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require("@whiskeysockets/baileys")

async function startBot() {
  console.log("🚀 Iniciando bot...")

  const { state, saveCreds } = await useMultiFileAuthState("session")

  const sock = makeWASocket({
    auth: state,
    browser: ["Ubuntu", "Chrome", "22.04"]
  })

  sock.ev.on("creds.update", saveCreds)

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect } = update

    if (connection === "connecting") {
      console.log("🔄 Conectando...")
    }

    if (connection === "open") {
      console.log("✅ Conectado!")
    }

    if (connection === "close") {
      const reason = lastDisconnect?.error?.output?.statusCode

      if (reason !== DisconnectReason.loggedOut) {
        console.log("🔁 Reconectando...")
        startBot()
      } else {
        console.log("❌ Sessão encerrada, rode novamente.")
      }
    }

    // 🔑 GERAR CÓDIGO COM DELAY (ESSENCIAL)
    if (!sock.authState.creds.registered && connection === "connecting") {
      setTimeout(async () => {
        try {
          const code = await sock.requestPairingCode("5521965416681")
          console.log("📲 Código:", code)
        } catch (err) {
          console.log("❌ Erro ao gerar código:", err.message)
        }
      }, 5000) // espera 5 segundos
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
    } else {
      resposta = "Digite 'start' para jogar."
    }

    await sock.sendMessage(msg.key.remoteJid, { text: resposta })
  })
}

startBot()
