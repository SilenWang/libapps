'use strict';

nassh.SftpBuffer = function(client){
  // The buffered data.
  this.buffer_ = '';
  
  // The SFTP client.
  this.client_ = client;
};

nassh.SftpBuffer.prototype.writeUTF8 = function(data) {
  this.buffer_ += data;
  
  // loop over buffer until all packets have been handled
  // TODO(mcdermottm): check for parsing errors, might not always be 0!
  //                   do a while(true) with a try/catch thingo
  try {
    while(this.buffer_.length > 4) { // need at least 4 bytes to read length field
      this.parseBuffer();
    }
  } catch (e) {
    if (e instanceof RangeError) {
      // Not enough bytes in buffer to read packet yet.
      return;
    } else if (e instanceof TypeError) {
      // Unexpected parameter/type.
      console.warn(e.name + ":" + e.message);
      return;
    }
    console.warn(e.name + ":" + e.message);
    console.warn(e.stack);
  }
};

nassh.SftpBuffer.prototype.parseBuffer = function() {
  // create packet containing the buffer
  var packet = new nassh.Packet(this.buffer_);
  
  // get packet data length
  var dataLength = packet.getUint32();
  
  // check the buffer contains a full and valid packet
  if (dataLength > this.buffer_.length - 4 && dataLength > 4) {
    throw new RangeError('Buffer too short to read a packet');
  }
  
  // slice buffer packet to contain the expected packet
  packet.slice(0, dataLength + 4);
  
  // remove the expected packet from buffer
  this.buffer_ = this.buffer_.substr(packet.getLength());

  // read packet
  this.readPacket(packet);
};


nassh.SftpBuffer.prototype.readPacket = function(packet) {
  var packetType = packet.getUint8();
  if (packetType == 2) {
      this.client_.pendingRequests.get('init')();
      return;
  }
  
  var ResponseType = nassh.ResponsePackets[packetType] || nassh.UnknownPacket;
  var responsePacket = new ResponseType(packet);
  
  // get request id and execute the callback
  var requestId = responsePacket.requestId;
  if(this.client_.pendingRequests.has(requestId)) {
    this.client_.pendingRequests.get(requestId)(responsePacket);
    this.client_.pendingRequests.delete(requestId);
  } else {
    throw new TypeError('Received reply to unknown request:', requestId);
  }
};


nassh.SftpBuffer.prototype.println = function(buffer) {
  this.print(buffer);
};


nassh.SftpBuffer.prototype.print = function(buffer) {
  console.log(buffer);
};