import unittest

from vericlaim.engine import DATA, SAMPLE, analyze, decide, extract, read_json


class ClaimsEngineTests(unittest.TestCase):
    def test_bundled_cases(self):
        claims = {claim["claim_id"]: claim for claim in read_json(DATA / "claims.json")}
        for expected in read_json(DATA / "expected-results.json"):
            with self.subTest(claim_id=expected["claim_id"]):
                result = analyze(claims[expected["claim_id"]])
                self.assertEqual(result["decision"], expected["coverage_decision"])
                self.assertEqual(result["route"], expected["route"])
                evidence = {item["evidence_id"]: item["label"] for item in result["evidence"]}
                self.assertLessEqual(set(result["citations"]), evidence.keys())
                for clause in expected["required_citations"]:
                    self.assertTrue(any(evidence[key].startswith(clause) for key in result["citations"]))
                for signal in result["fraud_signals"]:
                    self.assertLessEqual(set(signal["evidence_ids"]), evidence.keys())

    def test_original_sample_requires_policy_dates(self):
        claim = read_json(SAMPLE / "claim.json")
        result = analyze(claim)
        self.assertEqual(result["route"], "human_review")
        self.assertIsNone(result["eligible_amount_eur"])
        self.assertIn("effective dates", result["explanation"])
        excerpts = {item["evidence_id"]: item["excerpt"] for item in result["evidence"]}
        self.assertIn("1850 EUR", excerpts["ev-estimate"])
        self.assertIn("€300", excerpts["ev-policy"])
        self.assertIn("ev-clause-c01", result["citations"])

        claim["policy"].update(effective_from="2026-01-01", effective_to="2026-12-31")
        self.assertEqual(analyze(claim)["eligible_amount_eur"], 1550)

    def test_sample_without_estimate_requests_evidence(self):
        claim = read_json(SAMPLE / "claim.json")
        claim["attachments"] = []
        result = analyze(claim)
        self.assertEqual(result["route"], "human_review")
        self.assertIn("ev-clause-c03", result["citations"])

    def test_missing_citation_rejected(self):
        store = extract(read_json(DATA / "claims.json")[0])
        store["evidences"] = [item for item in store["evidences"]
                              if item["evidence_id"] != "ev-clause-c05"]
        with self.assertRaisesRegex(ValueError, "citation_invalid"):
            decide(store)

    def test_payout_is_calculated_from_validated_evidence(self):
        claim = read_json(DATA / "claims.json")[0]
        store = extract(claim)
        self.assertEqual(decide(store)["eligible_amount_eur"], 1550)
        for evidence in store["evidences"]:
            if evidence["evidence_id"] == "ev-policy":
                evidence["attributes"]["deductible_eur"] = 500
        self.assertEqual(decide(store)["eligible_amount_eur"], 1350)


if __name__ == "__main__":
    unittest.main()
