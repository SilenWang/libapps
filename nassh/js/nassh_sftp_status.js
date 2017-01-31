nassh.sftp.StatusError = function(statusPacket, expectedPacket) {
  this.name = 'StatusError';
  this.code = statusPacket.code;
  this.message = 'Received StatusPacket error in response to ' + expectedPacket
                + ' packet: ' + statusPacket.message;
  this.stack = (new Error()).stack;
};

nassh.sftp.StatusError.prototype = Object.create(Error.prototype);
nassh.sftp.StatusError.prototype.constructor = nassh.sftp.StatusError;