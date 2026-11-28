const mongoose = require('mongoose');

const deviceTokenSchema = new mongoose.Schema(
  {
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true,
      index: true,
    },

    expoPushToken: {
      type: String,
      required: true,
      trim: true,
    },

    plataforma: {
      type: String,
      enum: ['android', 'ios'],
      required: true,
    },

    ativo: {
      type: Boolean,
      default: true,
    },

    ultimoAcesso: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Um token de dispositivo deve possuir apenas um registro.
deviceTokenSchema.index(
  { expoPushToken: 1 },
  { unique: true }
);

// Facilita a busca dos dispositivos ativos de um usuário.
deviceTokenSchema.index({
  usuario: 1,
  ativo: 1,
});

const DeviceToken =
  mongoose.models.DeviceToken ||
  mongoose.model('DeviceToken', deviceTokenSchema);

module.exports = DeviceToken;
