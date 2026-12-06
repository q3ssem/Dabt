import unittest,copy
from verify_candidates import *
class TestDesign(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.d7,cls.d8,cls.d9=map(load,['07','08','09'])
  cls.s7=solve07(cls.d7)[1];cls.s8=solve08(cls.d8)[1];cls.s9=solve09(cls.d9)[1]
 def test_07_unique(self):self.assertEqual(len(self.s7),1)
 def test_07_start(self):self.assertIn('incomplete',schedule_errors(self.d7,{}))
 def test_07_resource(self):self.assertIn('resource:AB',schedule_errors(self.d7,{'A':0,'B':1},False))
 def test_07_shared_resources(self):self.assertIn('resource:EB',schedule_errors(self.d7,{'E':4,'B':3},False))
 def test_07_range(self):self.assertIn('window:B',schedule_errors(self.d7,{'B':7},False))
 def test_07_clue(self):self.assertIn('clue:GH',schedule_errors(self.d7,{'G':4,'H':7},False))
 def test_07_malformed(self):self.assertEqual(schedule_errors(self.d7,{'B':True}),['malformed'])
 def test_07_valid_witness(self):self.assertFalse(schedule_errors(self.d7,self.s7[0]))
 def test_08_two(self):self.assertEqual(len(self.s8),2)
 def test_08_all_solutions(self):self.assertTrue(all(not route_errors(self.d8,s) for s in self.s8))
 def test_08_start(self):self.assertIn('incomplete',route_errors(self.d8,{}))
 def test_08_edge_capacity(self):self.assertIn('edge_capacity:AP',route_errors(self.d8,{'a':['A','P','X'],'b':['A','P','X']},False))
 def test_08_shelter_capacity(self):self.assertIn('shelter_capacity:X',route_errors(self.d8,{'a':['A','P','X'],'e':['C','Q','X']},False))
 def test_08_wrong_shelter(self):self.assertIn('shelter_type:a',route_errors(self.d8,{'a':['A','Q','Z']},False))
 def test_08_wrong_edge(self):self.assertIn('missing_edge:AR',route_errors(self.d8,{'a':['A','R','Y']},False))
 def test_08_wrong_origin(self):self.assertIn('invalid_path:a',route_errors(self.d8,{'a':['B','P','X']},False))
 def test_08_unfinished(self):self.assertIn('unfinished:a',route_errors(self.d8,{'a':['A','P']}))
 def test_08_loop(self):self.assertIn('invalid_path:a',route_errors(self.d8,{'a':['A','P','A']},False))
 def test_09_two(self):self.assertEqual(len(self.s9),2)
 def test_09_all_solutions(self):self.assertTrue(all(not evidence_errors(self.d9,s) for s in self.s9))
 def test_09_start(self):self.assertIn('incomplete',evidence_errors(self.d9,{}))
 def test_09_shared_root(self):self.assertIn('shared_root:C',evidence_errors(self.d9,{'X':['A','C']},False))
 def test_09_impossible_date(self):self.assertIn('date:D->L2',evidence_errors(self.d9,{'X':['D']},False))
 def test_09_pre_event(self):self.assertIn('pre_event:H',evidence_errors(self.d9,{'Y':['H']},False))
 def test_09_wrong_claim(self):self.assertIn('claim_or_missing:A',evidence_errors(self.d9,{'Z':['A']},False))
 def test_09_not_selectable(self):self.assertIn('not_selectable:X1',evidence_errors(self.d9,{'X':['X1']},False))
 def test_09_duplicate(self):self.assertIn('pair:X',evidence_errors(self.d9,{'X':['A','A']},False))
 def test_09_corrupt_chain(self):
  d=copy.deepcopy(self.d9);next(r for r in d['records'] if r['id']=='L1')['refs']=['missing'];self.assertTrue(evidence_errors(d,{'X':['A']},False))
 def test_09_cycle(self):
  d=copy.deepcopy(self.d9);next(r for r in d['records'] if r['id']=='L1')['refs']=['A'];self.assertTrue(evidence_errors(d,{'X':['A']},False))
if __name__=='__main__':unittest.main(verbosity=2)
