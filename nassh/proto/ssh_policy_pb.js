export class SshPolicy {
  constructor() {
    this.sshKnownHosts = null;
    this.sshConfig = null;
  }

  setSshKnownHosts(value) {
    this.sshKnownHosts = value;
    return this;
  }

  getSshKnownHosts() {
    return this.sshKnownHosts;
  }

  setSshConfig(value) {
    this.sshConfig = value;
    return this;
  }

  getSshConfig() {
    return this.sshConfig;
  }

  static create(obj) {
    const policy = new SshPolicy();
    if (obj) {
      if (obj.sshKnownHosts != null) {
        policy.setSshKnownHosts(obj.sshKnownHosts);
      }
      if (obj.sshConfig != null) {
        policy.setSshConfig(obj.sshConfig);
      }
    }
    return policy;
  }

  static fromObject(json) {
    return SshPolicy.create(json);
  }

  toObject() {
    const obj = {};
    if (this.sshKnownHosts != null) {
      obj.sshKnownHosts = this.sshKnownHosts;
    }
    if (this.sshConfig != null) {
      obj.sshConfig = this.sshConfig;
    }
    return obj;
  }

  serializeBinary() {
    const writer = new ProtobufWriter();
    
    if (this.sshKnownHosts != null) {
      writer.writeString(1, this.sshKnownHosts);
    }
    
    if (this.sshConfig != null) {
      writer.writeString(2, this.sshConfig);
    }
    
    return writer.getBytes();
  }

  static deserializeBinary(buffer) {
    const reader = new ProtobufReader(buffer);
    const policy = new SshPolicy();
    
    while (reader.hasMore()) {
      const {fieldNumber, wireType} = reader.readTag();
      
      switch (fieldNumber) {
        case 1:
          if (wireType === 2) {
            policy.sshKnownHosts = reader.readString();
          } else {
            reader.skip(wireType);
          }
          break;
          
        case 2:
          if (wireType === 2) {
            policy.sshConfig = reader.readString();
          } else {
            reader.skip(wireType);
          }
          break;
          
        default:
          reader.skip(wireType);
      }
    }
    
    return policy;
  }

  static verify(obj) {
    if (obj.sshKnownHosts != null && typeof obj.sshKnownHosts !== 'string') {
      return 'sshKnownHosts must be a string';
    }
    if (obj.sshConfig != null && typeof obj.sshConfig !== 'string') {
      return 'sshConfig must be a string';
    }
    return null;
  }
}
