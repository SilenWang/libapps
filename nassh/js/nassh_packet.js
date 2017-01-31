nassh.Packet = function(opt_packet) {
  this.offset_ = 0;
  this.packet_ = opt_packet || '';
};


nassh.Packet.prototype.setUint8 = function(uint8) {
  this.packet_ += byteArrayToString([uint8]);
  this.offset_ += 1;
};


nassh.Packet.prototype.setUint32 = function(uint32) {
  this.packet_ += intTo4ByteString(uint32);
  this.offset_ += 4;
};


nassh.Packet.prototype.setUint64 = function(uint64) {
  this.packet_ += intTo8ByteString(uint64);
  this.offset_ += 8;
};


nassh.Packet.prototype.setString = function(string) {
  var stringLength = string.length;
  
  this.setUint32(stringLength);
  this.packet_ += string;
  this.offset_ += stringLength;
};


nassh.Packet.prototype.setData = function(data) {
  this.packet_ += data;
  this.offset_ += data.length;
};


nassh.Packet.prototype.getUint8 = function() {
  if (this.offset_ + 1 > this.packet_.length) {
    throw new Error('Packet too short to read a uint8');
  }
  
  var uint8 = this.packet_.charCodeAt(this.offset_);
  this.offset_ += 1;
  return uint8;
};


nassh.Packet.prototype.getUint32 = function() {
  if (this.offset_ + 4 > this.packet_.length) {
    throw new Error('Packet too short to read a uint32');
  }
  
  var uint32 = (this.packet_.charCodeAt(this.offset_) * 0x1000000) +
    (this.packet_.charCodeAt(this.offset_ + 1) * 0x10000) +
    (this.packet_.charCodeAt(this.offset_ + 2) * 0x100) +
    this.packet_.charCodeAt(this.offset_ + 3);
  this.offset_ += 4;
  return uint32;
};


nassh.Packet.prototype.getUint64 = function() {
  if (this.offset_ + 8 > this.packet_.length) {
    throw new Error('Packet too short to read a uint64');
  }
  
  var uint64 = (this.packet_.charCodeAt(this.offset_) * 0x100000000000000) +
    (this.packet_.charCodeAt(this.offset_ + 1) * 0x1000000000000) +
    (this.packet_.charCodeAt(this.offset_ + 2) * 0x10000000000) +
    (this.packet_.charCodeAt(this.offset_ + 3) * 0x100000000) +
    (this.packet_.charCodeAt(this.offset_ + 4) * 0x1000000) +
    (this.packet_.charCodeAt(this.offset_ + 5) * 0x10000) +
    (this.packet_.charCodeAt(this.offset_ + 6) * 0x100) +
    this.packet_.charCodeAt(this.offset_ + 7);
  this.offset_ += 8;
  return uint64;
};


nassh.Packet.prototype.getString = function() {
  var stringLength = this.getUint32();
  
  if (this.offset_ + stringLength > this.packet_.length) {
    throw new Error('Packet too short to read a string');
  }
  
  var string = this.packet_.substr(this.offset_, stringLength);
  this.offset_ += stringLength;
  return string;
};


nassh.Packet.prototype.getData = function() {
  var data = this.packet_.substr(this.offset_);
  this.offset_ += data.length;
  return data;
};


nassh.Packet.prototype.slice = function(beginSlice, opt_endSlice) {
  this.packet_ = this.packet_.slice(beginSlice, opt_endSlice || this.packet_.length);
};


nassh.Packet.prototype.toString = function() {
  return this.packet_;
};


nassh.Packet.prototype.toByteArray = function() {
  var array = new Uint8Array(this.packet_.length);
  for (var i = 0; i < array.length; i++) {
    array[i] = this.packet_.charCodeAt(i);
  }
  
  return array;
}


nassh.Packet.prototype.getLength = function() {
  return this.packet_.length;
};


function byteArrayToString(byteArray) {
  return String.fromCharCode.apply(String, byteArray);
}


//TODO(mcdermottm): consolidate these two \\\\\\\//////// and remove byteArrayToString
function intTo4ByteString(int) {
  var byteArray = new Uint8Array([
     (int & 0xff000000) >> 24,
     (int & 0x00ff0000) >> 16,
     (int & 0x0000ff00) >> 8,
     (int & 0x000000ff)
  ]);
  
  return byteArrayToString(byteArray);
}


function intTo8ByteString(int) {
  var byteArray = new Uint8Array([
    (int & 0xff00000000000000) >> 56,
    (int & 0x00ff000000000000) >> 48,
    (int & 0x0000ff0000000000) >> 40,
    (int & 0x000000ff00000000) >> 32,
    (int & 0x00000000ff000000) >> 24,
    (int & 0x0000000000ff0000) >> 16,
    (int & 0x000000000000ff00) >> 8,
    (int & 0x00000000000000ff)
  ]);
  
  return byteArrayToString(byteArray);
}