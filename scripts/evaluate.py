"""Measure which expected notes appear in retrieval results."""

import argparse
import json
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from backend import config
from backend.chat import make_context
from backend.index import hybrid_search, keyword_search, load_index
from backend.providers import chat_request, embed, read_chat_events


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--keyword-only", action="store_true")
    parser.add_argument("--answers", action="store_true")
    parser.add_argument("--limit", type=int)
    args = parser.parse_args()
    questions = [json.loads(line) for line in config.EVAL_FILE.read_text(encoding="utf-8").splitlines() if line.strip()]
    index = load_index()
    if not args.keyword_only and not index["manifest"]["embedding"]:
        raise ValueError("Build the Gemini index first, or explicitly use --keyword-only.")
    rows = []
    for question in questions[:args.limit]:
        start = time.perf_counter()
        if args.keyword_only:
            hits = keyword_search(index, question["question"], config.TOP_K)
        else:
            hits = hybrid_search(index, question["question"], embed(question["question"], "RETRIEVAL_QUERY"))
        expected = set(question["sources"])
        found = {hit["chunk"]["path"] for hit in hits}
        rank = next((position for position, hit in enumerate(hits) if hit["chunk"]["path"] in expected), -1)
        row = {**question, "retrieved": [hit["chunk"]["path"] for hit in hits]}
        if expected:
            row.update({"hit1": int(rank == 0), "hitK": int(rank >= 0), "reciprocalRank": 0 if rank < 0 else 1 / (rank + 1), "allSources": int(expected <= found)})
        if args.answers:
            system, _ = make_context(hits)
            response = chat_request([{"role": "user", "content": question["question"]}], system)
            answer = ""
            for packet in read_chat_events(response):
                choices = packet.get("choices", [])
                if choices:
                    answer += choices[0].get("delta", {}).get("content", "")
            response.close()
            row["answer"] = answer
        row["milliseconds"] = round((time.perf_counter() - start) * 1000)
        rows.append(row)
        print(f"[{len(rows)}] {question['type']}: {question['question']}")
        if not args.keyword_only:
            time.sleep(30 if args.answers else config.EMBED_REQUEST_DELAY_MS / 1000)
    scored = [row for row in rows if "hit1" in row]
    average = lambda key: sum(row[key] for row in scored) / (len(scored) or 1)
    report = {
        "mode": "keyword-only" if args.keyword_only else "hybrid",
        "answersGenerated": args.answers,
        "index": index["manifest"]["version"],
        "questions": len(rows),
        "scoredQuestions": len(scored),
        "hit1": average("hit1"),
        "hitK": average("hitK"),
        "mrr": average("reciprocalRank"),
        "allSources": average("allSources"),
        "note": "Retrieval scores compare expected source files. Review generated answers against required_facts.",
        "rows": rows,
    }
    config.EVAL_OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    filename = time.strftime("%Y-%m-%dT%H-%M-%SZ.json", time.gmtime())
    output = config.EVAL_OUTPUT_DIR / filename
    output.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps({key: value for key, value in report.items() if key != "rows"}, indent=2))
    print(f"Saved {output}")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(str(error))
        raise SystemExit(1)
