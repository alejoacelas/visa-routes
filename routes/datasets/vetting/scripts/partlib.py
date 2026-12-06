"""Shared writer for parts/<slug>.questions.csv, .documents.csv and .rules.md.
Usage from a sponsor script: write(parts_dir, slug, questions, documents, rules_md)."""
import csv
import os

QH = ['sponsor', 'category', 'document_type', 'question_verbatim', 'trait', 'source_url',
      'document_date_or_retrieved_date', 'local_text_file']
DH = ['sponsor', 'document', 'URL', 'date', 'local_file', 'notes']
TRAITS = {'staff_size', 'residential_or_home_office', 'self_funded_or_pay', 'new_organisation', 'supervisor',
          'site_visit', 'insurance_workers_comp', 'financials_revenue', 'legal_status_ein', 'other'}


def doc_rows(sponsor, category, doctype, url, date, txt, items):
    """items: list of (question_verbatim, trait)."""
    out = []
    for q, t in items:
        assert t in TRAITS, t
        out.append([sponsor, category, doctype, q, t, url, date, txt])
    return out


def write(parts_dir, slug, questions, documents, rules_md):
    os.makedirs(parts_dir, exist_ok=True)
    with open(os.path.join(parts_dir, f'{slug}.questions.csv'), 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(QH)
        w.writerows(questions)
    with open(os.path.join(parts_dir, f'{slug}.documents.csv'), 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(DH)
        w.writerows(documents)
    with open(os.path.join(parts_dir, f'{slug}.rules.md'), 'w') as f:
        f.write(rules_md.strip() + '\n')
    print(slug, len(questions), 'questions', len(documents), 'documents')
