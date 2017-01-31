nassh.SftpStatus = function(statusPacket, expectedPacket) {
  this.name = 'SftpError';
  this.code = statusPacket.code;
  this.message = 'Received error packet in response to ' + expectedPacket
                + ' packet: ' + statusPacket.message;
  this.stack = (new Error()).stack;
};

nassh.SftpStatus.prototype = Object.create(Error.prototype);
nassh.SftpStatus.prototype.constructor = nassh.SftpStatus;