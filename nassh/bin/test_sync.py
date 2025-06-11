#!/usr/bin/env python3
# Copyright 2025 The ChromiumOS Authors
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

import re
import unittest
from pathlib import Path

class ColorTestResult(unittest.TextTestResult):
    def addFailure(self, test, err):
        super().addFailure(test, err)
        self.stream.write('\033[91mFAIL\033[0m')  # Red FAIL
        self.stream.write('\n')
    
    def addError(self, test, err):
        super().addError(test, err)
        self.stream.write('\033[91mERROR\033[0m')  # Red ERROR
        self.stream.write('\n')

class ColorTestRunner(unittest.TextTestRunner):
    resultclass = ColorTestResult

class ProtoField:
    def __init__(self, name: str):
        self.name = name
        self.camel_name = self.to_camel_case(name)
        
    def to_camel_case(self, snake_str: str) -> str:
        components = snake_str.split('_')
        return components[0] + ''.join(word.capitalize() for word in components[1:])

def parse_proto_fields(content: str):
    fields = []
    lines = content.split('\n')
    in_message = False
    
    for line in lines:
        line = line.strip()
        
        # Skip comments and empty lines
        if not line or line.startswith('//') or line.startswith('/*'):
            continue
            
        if 'message' in line and '{' in line:
            in_message = True
        elif line == '}' and in_message:
            in_message = False
        elif in_message:
            # Match: (optional|required|repeated)? type field_name = number;
            match = re.match(r'(?:optional|required|repeated)?\s*\w+\s+(\w+)\s*=\s*\d+', line)
            if match:
                fields.append(ProtoField(match.group(1)))
    return fields

class ProtoJsSyncTests(unittest.TestCase):
    def setUp(self):
        self.proto_file = Path("proto/ssh_policy.proto")
        self.js_file = Path("js/ssh_policy.js")
        
        with open(self.proto_file, 'r') as f:
            self.proto_content = f.read()
        with open(self.js_file, 'r') as f:
            self.js_content = f.read()
            
        self.fields = parse_proto_fields(self.proto_content)

    def test_class_exists(self):
        self.assertIn('class SshPolicy', self.js_content, "Class name not found")

    def test_constructor_exists(self):
        self.assertIn('constructor()', self.js_content, "constructor() method not found")

    def test_create_method_exists(self):
        self.assertIn('static create(', self.js_content, "create() method not found")

    def test_getters_setters_exist(self):
        for field in self.fields:
            capitalized = field.camel_name[0].upper() + field.camel_name[1:]
            getter = f"get{capitalized}"
            setter = f"set{capitalized}"
            # print("getter %s", getter)
            self.assertIn(getter, self.js_content, f"getter for {field} not found")
            self.assertIn(setter, self.js_content, f"setter for {field} not found")

    def test_camel_case_used(self):
        for field in self.fields:
            self.assertIn(field.camel_name, self.js_content, f"field for {field} not found")

# def run_sync_tests(verbose: bool = False) -> bool:
#     unittest.main()
    # suite = unittest.TestLoader().loadTestsFromTestCase(ProtoJsSyncTests)
    
    # if verbose:
    #     runner = unittest.TextTestRunner(verbosity=2)
    # else:
    #     import os
    #     runner = unittest.TextTestRunner(verbosity=0, stream=open(os.devnull, 'w'))
    
    # result = runner.run(suite)

    # if result.wasSuccessful():
    #     print("success")
    # else:
    #     print("fail")

    # return result.wasSuccessful()

# if __name__ == "__main__":
    # success = run_sync_tests(verbose=True)
    # exit(0 if success else 1)
