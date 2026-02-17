from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Optional, Any
import subprocess
import tempfile
import os
import time
import ast
import numpy as np

app = FastAPI(title="AAI Evaluation Engine")

class TestCase(BaseModel):
    input: str
    output: str
    points: float
    isHidden: Optional[bool] = False

class EvaluationRequest(BaseModel):
    submissionId: str
    code: str
    language: str
    testCases: List[TestCase]
    constraints: Optional[Dict[str, float]] = None

class EvaluationResponse(BaseModel):
    score: float
    feedback: str
    metadata: Dict[str, Any]

@app.get("/health")
async def health_check():
    return {"status": "ok"}

@app.post("/evaluate", response_model=EvaluationResponse)
async def evaluate_submission(request: EvaluationRequest):
    if request.language != "python":
        raise HTTPException(status_code=400, detail="Only Python evaluated currently")

    # 1. Static Analysis (Security & Style)
    if is_unsafe(request.code):
        return EvaluationResponse(
            score=0, 
            feedback="Security violation: Forbidden imports or commands detected.",
            metadata={"security_violation": True}
        )
    
    # 2. Dynamic Execution
    results = run_test_cases(request.code, request.testCases)
    
    # 3. Calculate Score
    total_score = sum(r["points"] for r in results if r["passed"])
    max_score = sum(tc.points for tc in request.testCases)
    final_score = (total_score / max_score) * 100 if max_score > 0 else 0

    return EvaluationResponse(
        score=final_score,
        feedback=generate_feedback(results),
        metadata={
            "tests_total": len(request.testCases),
            "tests_passed": sum(1 for r in results if r["passed"]),
            "execution_time": max(r.get("time", 0) for r in results)
        }
    )

class SecurityVisitor(ast.NodeVisitor):
    def visit_Import(self, node):
        for alias in node.names:
            if alias.name in ['os', 'sys', 'subprocess', 'shutil']:
                raise SecurityViolation(f"Importing '{alias.name}' is forbidden")
        self.generic_visit(node)

    def visit_ImportFrom(self, node):
        if node.module in ['os', 'sys', 'subprocess', 'shutil']:
            raise SecurityViolation(f"Importing from '{node.module}' is forbidden")
        self.generic_visit(node)

    def visit_Call(self, node):
        if isinstance(node.func, ast.Name):
            if node.func.id in ['exec', 'eval', 'open', '__import__']:
                raise SecurityViolation(f"Use of '{node.func.id}' is forbidden")
        self.generic_visit(node)

class SecurityViolation(Exception):
    pass

def is_unsafe(code: str) -> bool:
    try:
        tree = ast.parse(code)
        visitor = SecurityVisitor()
        visitor.visit(tree)
        return False
    except SecurityViolation as e:
        return True
    except Exception as e:
        # Syntax error will be caught during execution
        return False

def run_test_cases(code: str, test_cases: List[TestCase]) -> List[Dict]:
    results = []
    
    for tc in test_cases:
        try:
            # Write code to temp file
            with tempfile.NamedTemporaryFile(mode='w', suffix='.py', delete=False) as tmp:
                tmp.write(code)
                tmp_path = tmp.name
            
            # Prepare input
            input_data = tc.input.encode('utf-8')
            
            # Execute
            start_time = time.time()
            process = subprocess.run(
                ['python', tmp_path],
                input=input_data,
                capture_output=True,
                timeout=2.0 # 2s timeout
            )
            duration = time.time() - start_time
            
            # Cleanup
            os.unlink(tmp_path)
            
            # Verify output
            actual_output = process.stdout.decode('utf-8').strip()
            stderr_output = process.stderr.decode('utf-8').strip()
            
            if stderr_output and not actual_output:
                # Runtime error occurring
                passed = False
                actual_output = f"Error: {stderr_output}"
            else:
                expected_output = tc.output.strip()
                passed = actual_output == expected_output
            
            results.append({
                "passed": passed,
                "input": tc.input,
                "expected": expected_output,
                "actual": actual_output,
                "points": tc.points if passed else 0,
                "time": duration
            })
            
        except subprocess.TimeoutExpired:
            results.append({"passed": False, "points": 0, "error": "Timeout", "time": 2.0})
        except Exception as e:
            results.append({"passed": False, "points": 0, "error": str(e), "time": 0})
            
    return results

def generate_feedback(results: List[Dict]) -> str:
    passed = sum(1 for r in results if r["passed"])
    total = len(results)
    if passed == total:
        return "Excellent! All test cases passed."
    
    feedback = []
    for i, r in enumerate(results):
        if not r["passed"]:
            feedback.append(f"Test Case {i+1} Failed: Expected {r.get('expected')} but got {r.get('actual') or r.get('error')}")
    
    return "\n".join(feedback)
