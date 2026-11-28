const deviceTokenService =
  require('../services/deviceTokenService');

const registrar = async (req, res) => {
  try {
    const usuarioId = req.user?.id;

    if (!usuarioId) {
      return res.status(401).json({
        mensagem: 'Usuário não autenticado.',
      });
    }

    const dispositivo =
      await deviceTokenService.registrarDispositivo(
        usuarioId,
        req.body
      );

    return res.status(200).json({
      mensagem: 'Dispositivo registrado com sucesso.',
      dispositivo: {
        plataforma: dispositivo.plataforma,
        ativo: dispositivo.ativo,
      },
    });
  } catch (error) {
    return res.status(error.status || 500).json({
      mensagem: error.message ||
        'Erro ao registrar dispositivo.',
    });
  }
};

const desativar = async (req, res) => {
  try {
    const usuarioId = req.user?.id;

    if (!usuarioId) {
      return res.status(401).json({
        mensagem: 'Usuário não autenticado.',
      });
    }

    await deviceTokenService.desativarDispositivo(
      usuarioId,
      req.body.expoPushToken
    );

    return res.status(200).json({
      mensagem: 'Dispositivo desativado com sucesso.',
    });
  } catch (error) {
    return res.status(error.status || 500).json({
      mensagem: error.message ||
        'Erro ao desativar dispositivo.',
    });
  }
};

module.exports = {
  registrar,
  desativar,
};
