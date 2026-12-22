import os
import re
import argparse

def split_novel(input_file, output_dir, chapters_per_file=50):
    """
    按章节自动拆分《斗破苍穹》TXT 全文的自动化脚本。
    由于整本小说高达数千万字（几十MB），直接阅读或放入 AI 上下文会导致崩溃。
    本脚本利用正则匹配将原著按【固定章节数量/卷】自动切割为多个小巧的 Markdown 文件。
    """
    if not os.path.exists(input_file):
        print(f"❌ 找不到输入文件: {input_file}")
        print("请自行下载《斗破苍穹》TXT 全文，并将其命名为 doupo.txt 放在当前目录下。")
        return

    if not os.path.exists(output_dir):
        os.makedirs(output_dir)

    # 匹配“第XXX章”或“第XXX节”的正则表达式
    chapter_pattern = re.compile(r'^第[一二三四五六七八九十百千0-9\s]+[章|节]')
    
    current_chapter_count = 0
    current_file_index = 1
    current_content = []
    
    print(f"📖 开始读取小说文件: {input_file}...")
    
    with open(input_file, 'r', encoding='utf-8', errors='ignore') as f:
        for line in f:
            if chapter_pattern.match(line.strip()):
                current_chapter_count += 1
                
                # 达到分卷数量，将缓存内容写入新文件
                if current_chapter_count > chapters_per_file:
                    save_chunk(current_content, output_dir, current_file_index, chapters_per_file)
                    current_file_index += 1
                    current_chapter_count = 1
                    current_content = []
            
            current_content.append(line)
            
    # 写入最后一批残留章节
    if current_content:
        save_chunk(current_content, output_dir, current_file_index, chapters_per_file)
        
    print("\n✅ 小说拆分完成！")
    print(f"所有拆分文件已妥善归档至: {os.path.abspath(output_dir)}")


def save_chunk(content, output_dir, file_index, limit):
    start_chap = (file_index - 1) * limit + 1
    end_chap = start_chap + limit - 1
    filename = f"doupo_chapters_{start_chap}_to_{end_chap}.md"
    filepath = os.path.join(output_dir, filename)
    
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(f"# 斗破苍穹原著参考 - 第 {start_chap} 至 {end_chap} 章\n\n")
        f.writelines(content)
    
    print(f" - 已生成分卷文件: {filename}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="斗破苍穹小说全文按章拆分归档工具")
    parser.add_argument('--input', type=str, default='doupo.txt', help='输入的 TXT 小说全文文件路径')
    parser.add_argument('--outdir', type=str, default='../docs/novel_reference/chapters', help='拆分后 Markdown 文件的存放目录')
    parser.add_argument('--split', type=int, default=50, help='每个文件包含的章节数 (默认50章)')
    
    args = parser.parse_args()
    
    # 确保在当前脚本所在目录下运行
    script_dir = os.path.dirname(os.path.abspath(__file__))
    input_path = os.path.join(script_dir, args.input) if not os.path.isabs(args.input) else args.input
    out_dir = os.path.join(script_dir, args.outdir) if not os.path.isabs(args.outdir) else args.outdir
    
    split_novel(input_path, out_dir, args.split)
