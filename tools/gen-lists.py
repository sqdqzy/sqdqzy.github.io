# -*- coding: utf-8 -*-
"""扫描 scenes/ tools/ games/ 目录，生成同源静态索引 JSON。

页面首屏直接读这些 JSON（同源、瞬间返回），不再等 GitHub API；
后台再拉一次 API 覆盖，保证「往目录里放文件夹就自动出现」的能力。

用法：python tools/gen-lists.py
"""
import io, json, os, sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

TARGETS = [
    ('scenes', 'scenes.json'),
    ('tools', 'tools.json'),
    ('games', 'games.json'),
]


def read_text(path):
    with io.open(path, encoding='utf-8') as f:
        raw = f.read()
    return raw.replace('\r\n', '\n').replace('\r', '\n')


def build(sub_dir):
    root = os.path.join(BASE, sub_dir)
    if not os.path.isdir(root):
        return []
    out = []
    for name in sorted(os.listdir(root)):
        d = os.path.join(root, name)
        if not os.path.isdir(d):
            continue
        if not os.path.isfile(os.path.join(d, 'index.html')):
            continue
        intro = os.path.join(d, '简介.txt')
        if not os.path.isfile(intro):
            continue
        lines = [l.strip() for l in read_text(intro).split('\n') if l.strip()]
        if not lines:
            continue
        out.append({
            'name': name,
            'title': lines[0],
            'desc': ' '.join(lines[1:]),
        })
    return out


def main():
    for sub_dir, out_name in TARGETS:
        items = build(sub_dir)
        path = os.path.join(BASE, out_name)
        payload = json.dumps(items, ensure_ascii=False, indent=2) + '\n'
        with io.open(path, 'w', encoding='utf-8', newline='\n') as f:
            f.write(payload)
        print('%-8s -> %-12s %d 项' % (sub_dir, out_name, len(items)))


if __name__ == '__main__':
    main()
