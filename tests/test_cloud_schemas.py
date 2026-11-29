import json
from pathlib import Path
import unittest

from jsonschema import Draft202012Validator


ROOT = Path(__file__).parents[1]
SCHEMAS = ROOT / "schemas"


class CloudSchemaTests(unittest.TestCase):
    def test_all_schemas_pass_draft_2020_12_meta_validation(self):
        for path in sorted(SCHEMAS.glob("*.schema.json")):
            with self.subTest(schema=path.name):
                schema = json.loads(path.read_text(encoding="utf-8"))
                self.assertEqual(
                    schema["$schema"],
                    "https://json-schema.org/draft/2020-12/schema",
                )
                Draft202012Validator.check_schema(schema)

    def test_cloud_object_requires_client_encrypted_payload(self):
        schema = json.loads(
            (SCHEMAS / "cloud-object.schema.json").read_text(encoding="utf-8")
        )
        validator = Draft202012Validator(schema)
        sample = {
            "schema_version": "0.1.0",
            "object_id": "123e4567-e89b-12d3-a456-426614174000",
            "category": "user_file",
            "ciphertext_sha256": "a" * 64,
            "ciphertext_size": 2048,
            "client_encrypted": True,
        }
        validator.validate(sample)
        sample["client_encrypted"] = False
        with self.assertRaises(Exception):
            validator.validate(sample)

    def test_backup_manifest_contains_only_object_references(self):
        schema = json.loads(
            (SCHEMAS / "backup-manifest.schema.json").read_text(encoding="utf-8")
        )
        validator = Draft202012Validator(schema)
        sample = {
            "schema_version": "0.1.0",
            "backup_id": "123e4567-e89b-12d3-a456-426614174000",
            "created_at": "2026-11-29T12:00:00Z",
            "source_device_id": "device-a",
            "objects": [{
                "object_id": "123e4567-e89b-12d3-a456-426614174001",
                "category": "backup_blob",
                "ciphertext_sha256": "b" * 64,
                "ciphertext_size": 1024,
            }],
            "total_ciphertext_size": 1024,
        }
        validator.validate(sample)
        sample["objects"][0]["content_key"] = "must-not-be-present"
        with self.assertRaises(Exception):
            validator.validate(sample)


if __name__ == "__main__":
    unittest.main()
