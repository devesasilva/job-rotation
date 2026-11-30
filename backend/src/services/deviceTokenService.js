const mongoose = require('mongoose');
const DeviceToken = require('../models/DeviceToken');

const registrarDispositivo = async (
  usuarioId,
  { expoPushToken, plataforma }
) => {
  if (!mongoose.isValidObjectId(usuarioId)) {
    const erro = new Error('Usuário inválido.');
    erro.status = 400;
    throw erro;
  }

  if (
    typeof expoPushToken !== 'string' ||
    !/^ExponentPushToken\[[^\]]+\]$/.test(expoPushToken)
  ) {
    const erro = new Error('Expo Push Token inválido.');
    erro.status = 400;
    throw erro;
  }

  if (!['android', 'ios'].includes(plataforma)) {
    const erro = new Error('Plataforma inválida.');
    erro.status = 400;
    throw erro;
  }

  const dispositivo = await DeviceToken.findOneAndUpdate(
    { expoPushToken },
    {
      $set: {
        usuario: usuarioId,
        plataforma,
        ativo: true,
        ultimoAcesso: new Date(),
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );

  return dispositivo;
};

const desativarDispositivo = async (
  usuarioId,
  expoPushToken
) => {
  if (
    typeof expoPushToken !== 'string' ||
    !expoPushToken.trim()
  ) {
    const erro = new Error('Expo Push Token obrigatório.');
    erro.status = 400;
    throw erro;
  }

  const dispositivo = await DeviceToken.findOneAndUpdate(
    {
      usuario: usuarioId,
      expoPushToken,
    },
    {
      $set: {
        ativo: false,
      },
    },
    {
      new: true,
    }
  );

  return dispositivo;
};

module.exports = {
  registrarDispositivo,
  desativarDispositivo,
};
