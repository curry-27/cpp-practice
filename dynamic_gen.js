// 参数化无限动态出题引擎（每次随机生成新参数与精确追踪，杜绝死背选项）
window.CPP_DYNAMIC_GEN = (function () {
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function buildUniqueOptions(correctStr, distractors) {
    const set = new Set([correctStr]);
    const list = [correctStr];
    for (const d of distractors) {
      const s = String(d);
      if (!set.has(s)) {
        set.add(s);
        list.push(s);
      }
      if (list.length === 4) break;
    }
    let guard = 1;
    while (list.length < 4 && guard < 30) {
      let fallback;
      if (/\d+/.test(correctStr)) {
        const delta = (guard % 2 === 1 ? 1 : -1) * Math.ceil(guard / 2);
        fallback = correctStr.replace(/(-?\d+)(?!.*\d)/, m => String(parseInt(m, 10) + delta));
      } else {
        fallback = correctStr.slice(0, Math.max(1, correctStr.length - 1)) + String.fromCharCode(65 + (guard % 26));
      }
      guard++;
      if (!set.has(fallback)) {
        set.add(fallback);
        list.push(fallback);
      }
    }
    const shuffled = shuffle(list);
    return { options: shuffled, answer: shuffled.indexOf(correctStr) };
  }

  // 1. 指针 *p++ / (*p)++ 随机参数题
  function genPointerInc() {
    const a0 = randInt(3, 18);
    const a1 = randInt(20, 45);
    const a2 = randInt(50, 80);
    const x = a0;
    const y = a1;
    const last = a1 + 1;
    const ans = `${x} ${y} ${last}`;
    const built = buildUniqueOptions(ans, [
      `${a0 + 1} ${a1} ${last}`,
      `${a1} ${a1} ${a2}`,
      `${x} ${a1 + 1} ${a1 + 1}`,
      `${x} ${y} ${a2}`
    ]);
    return {
      id: `dyn_ptr_inc_${Date.now()}_${randInt(10, 99)}`,
      cat: 'pointer',
      type: 'output',
      diff: '基础',
      sub: '指针 *p++ 与 (*p)++（动态）',
      filename: 'dyn_ptr.c',
      dynamic: true,
      prompt: '推演下面指针代码，运行后的输出结果是什么？',
      code: `#include <stdio.h>
int main() {
    int a[] = {${a0}, ${a1}, ${a2}};
    int *p = a;
    int x = *p++;
    int y = (*p)++;
    printf("%d %d %d", x, y, *p);
    return 0;
}`,
      options: built.options,
      answer: built.answer,
      answerText: ans,
      hint: '先拆解：*p++ 取旧值后移指针；(*p)++ 取旧值后给指向元素 +1，指针不移动。',
      trace: [
        { step: '初始', state: `a = [${a0}, ${a1}, ${a2}], p -> a[0]` },
        { step: 'x = *p++', state: `x = ${a0}, p 移向 a[1](${a1})` },
        { step: 'y = (*p)++', state: `y = ${a1}, a[1] 变为 ${last}, p 仍指向 a[1]` }
      ],
      steps: [
        `<code>*p++</code> 先取出 <code>a[0] = ${a0}</code> 赋给 <code>x</code>，随后 <code>p</code> 指向 <code>a[1]</code>。`,
        `<code>(*p)++</code> 先把 <code>a[1] = ${a1}</code> 赋给 <code>y</code>，再让 <code>a[1]</code> 自增为 <code>${last}</code>。`,
        `最终打印 <code>${ans}</code>。`
      ],
      pitfall: '区分移指针 (*p++) 与改元素 ((*p)++)，不要心急跳步。'
    };
  }

  // 2. 指针偏移与数组修改
  function genPointerOffset() {
    const arr = [randInt(2, 9), randInt(10, 19), randInt(20, 29), randInt(30, 39), randInt(40, 49)];
    const shift = randInt(1, 2);
    const delta = randInt(3, 9);
    const out1 = arr[shift + 1];
    const out2 = arr[shift] + delta;
    const ans = `${out1} ${out2}`;
    const built = buildUniqueOptions(ans, [
      `${arr[shift]} ${out2}`,
      `${arr[shift + 2]} ${out2}`,
      `${out1} ${arr[shift]}`,
      `${out1} ${arr[shift + 1] + delta}`
    ]);
    return {
      id: `dyn_ptr_off_${Date.now()}_${randInt(10, 99)}`,
      cat: 'pointer',
      type: 'output',
      diff: '基础',
      sub: '指针偏移与下标等价（动态）',
      filename: 'dyn_ptr_off.c',
      dynamic: true,
      prompt: '计算下面指针偏移后的输出结果：',
      code: `#include <stdio.h>
int main() {
    int a[5] = {${arr.join(', ')}};
    int *p = a + ${shift};
    p[0] += ${delta};
    printf("%d %d", *(p + 1), a[${shift}]);
    return 0;
}`,
      options: built.options,
      answer: built.answer,
      answerText: ans,
      hint: `p 指向 a[${shift}]，因此 p[0] 就是 a[${shift}]，*(p + 1) 就是 a[${shift + 1}]。`,
      trace: [
        { step: `p = a + ${shift}`, state: `p 指向 a[${shift}] = ${arr[shift]}` },
        { step: `p[0] += ${delta}`, state: `a[${shift}] 变成 ${out2}` },
        { step: '*(p + 1)', state: `指向 a[${shift + 1}] = ${out1}` }
      ],
      steps: [
        `<code>p = a + ${shift}</code> 使 <code>p</code> 指向 <code>a[${shift}]</code>。`,
        `<code>p[0] += ${delta}</code> 直接修改 <code>a[${shift}]</code> 为 <code>${out2}</code>。`,
        `<code>*(p + 1)</code> 读取 <code>a[${shift + 1}] = ${out1}</code>，输出 <code>${ans}</code>。`
      ],
      pitfall: '指针 p 偏移后，p[k] 对应的原数组下标就是“偏移量 + k”。'
    };
  }

  // 3. 结构体内存对齐动态题
  function genStructAlign() {
    const types = [
      { name: 'char', size: 1, align: 1 },
      { name: 'short', size: 2, align: 2 },
      { name: 'int', size: 4, align: 4 },
      { name: 'double', size: 8, align: 8 }
    ];
    const picked = [
      types[randInt(0, 1)],
      types[randInt(2, 3)],
      types[randInt(0, 2)]
    ];
    let offset = 0;
    let maxAlign = 1;
    const trace = [];
    const fields = ['a', 'b', 'c'];
    picked.forEach((t, idx) => {
      maxAlign = Math.max(maxAlign, t.align);
      const rem = offset % t.align;
      if (rem !== 0) {
        const pad = t.align - rem;
        trace.push({ step: `对齐 ${t.name} ${fields[idx]}`, state: `补 ${pad} 字节空洞（偏移 ${offset}~${offset + pad - 1}）` });
        offset += pad;
      }
      trace.push({ step: `${t.name} ${fields[idx]}`, state: `偏移 ${offset}~${offset + t.size - 1}（占 ${t.size} 字节）` });
      offset += t.size;
    });
    const rawEnd = offset;
    const total = Math.ceil(offset / maxAlign) * maxAlign;
    if (total > rawEnd) {
      trace.push({ step: '尾填充', state: `总大小向上补齐为 ${maxAlign} 的倍数：${rawEnd} -> ${total}` });
    }
    const sumOnly = picked.reduce((s, t) => s + t.size, 0);
    const ans = String(total);
    const built = buildUniqueOptions(ans, [
      String(sumOnly),
      String(rawEnd),
      String(total + maxAlign),
      String(Math.max(4, total - 4))
    ]);
    return {
      id: `dyn_align_${Date.now()}_${randInt(10, 99)}`,
      cat: 'array_struct',
      type: 'output',
      diff: '提高',
      sub: '结构体字节对齐速算（动态）',
      filename: 'dyn_align.c',
      dynamic: true,
      prompt: '在 Visual Studio x64 默认对齐规则下，下面结构体 sizeof(struct S) 是多少？',
      code: `#include <stdio.h>
struct S {
    ${picked[0].name} a;
    ${picked[1].name} b;
    ${picked[2].name} c;
};
int main() {
    printf("%zu", sizeof(struct S));
    return 0;
}`,
      options: built.options,
      answer: built.answer,
      answerText: ans,
      hint: `各成员大小：char=1, short=2, int=4, double=8；最大对齐值为 ${maxAlign}。`,
      trace,
      steps: [
        `依次按成员自身大小对齐放置，放完 <code>c</code> 时占到偏移 <code>${rawEnd}</code>。`,
        `结构体最大对齐值为 <code>${maxAlign}</code>，将 <code>${rawEnd}</code> 向上取整为 <code>${maxAlign}</code> 的倍数得 <code>${total}</code>。`
      ],
      pitfall: '算结构体大小永远分两步：① 成员偏移向自身对齐；② 总大小向最大成员对齐。'
    };
  }

  // 4. 冒泡排序第 1 趟动态推演
  function genBubblePass1() {
    const pool = shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5);
    const orig = pool.slice();
    const a = pool.slice();
    for (let j = 0; j < a.length - 1; j++) {
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
      }
    }
    const ans = a.join(' ');
    const sorted = orig.slice().sort((x, y) => x - y).join(' ');
    const sel = orig.slice();
    let minIdx = 0;
    for (let i = 1; i < sel.length; i++) if (sel[i] < sel[minIdx]) minIdx = i;
    [sel[0], sel[minIdx]] = [sel[minIdx], sel[0]];
    const swapped01 = orig.slice();
    [swapped01[0], swapped01[1]] = [swapped01[1], swapped01[0]];
    const swapLast = orig.slice();
    [swapLast[swapLast.length - 1], swapLast[0]] = [swapLast[0], swapLast[swapLast.length - 1]];
    const built = buildUniqueOptions(ans, [
      sorted,
      sel.join(' '),
      swapped01.join(' '),
      orig.join(' '),
      orig.slice().reverse().join(' '),
      swapLast.join(' ')
    ]);
    return {
      id: `dyn_bubble_${Date.now()}_${randInt(10, 99)}`,
      cat: 'sort_multifile',
      type: 'output',
      diff: '基础',
      sub: '冒泡排序第一趟结果（动态）',
      filename: 'dyn_bubble.c',
      dynamic: true,
      prompt: '对下面 5 个数执行升序冒泡排序，【第一趟】结束后数组序列是？',
      code: `#include <stdio.h>
int main() {
    int a[5] = {${orig.join(', ')}};
    for (int j = 0; j < 4; j++) {
        if (a[j] > a[j + 1]) {
            int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
        }
    }
    for (int i = 0; i < 5; i++) printf(i ? " %d" : "%d", a[i]);
    return 0;
}`,
      options: built.options,
      answer: built.answer,
      answerText: ans,
      hint: '从 j=0 到 j=3 逐对比较相邻元素，左边大就互换。',
      steps: [
        `初始数组为 <code>${orig.join(' ')}</code>。`,
        `从左往右相邻两两比较并把较大者右移，第一趟结束后最大值 <code>${a[4]}</code> 一定沉到最右边。`,
        `第一趟结果为 <code>${ans}</code>。`
      ],
      pitfall: '第一趟冒泡只能保证“最大值归位到最右端”，别误选成全部排好序的结果。'
    };
  }

  // 5. C++ 引用别名动态题
  function genCppRef() {
    const a0 = randInt(5, 25);
    const b0 = randInt(30, 60);
    const add = randInt(2, 9);
    const finalA = b0 + add;
    const ans = `${finalA} ${b0}`;
    const built = buildUniqueOptions(ans, [
      `${a0} ${b0 + add}`,
      `${b0} ${b0 + add}`,
      `${a0 + add} ${b0}`,
      `${finalA} ${finalA}`
    ]);
    return {
      id: `dyn_ref_${Date.now()}_${randInt(10, 99)}`,
      cat: 'cpp_ref',
      type: 'output',
      diff: '基础',
      sub: '引用绑定不可更改（动态）',
      filename: 'dyn_ref.cpp',
      dynamic: true,
      prompt: '下面 C++ 代码使用引用 r，运行后输出什么？',
      code: `#include <iostream>
using namespace std;
int main() {
    int a = ${a0}, b = ${b0};
    int &r = a;
    r = b;
    r += ${add};
    cout << a << " " << b;
    return 0;
}`,
      options: built.options,
      answer: built.answer,
      answerText: ans,
      hint: 'r 绑定的是 a，后面的 r = b 只是给 a 赋值，不会改绑到 b！',
      trace: [
        { step: 'int &r = a', state: `r 是 a 的别名（初始 ${a0}）` },
        { step: 'r = b', state: `把 b(${b0}) 赋给 a -> a=${b0}, b=${b0}` },
        { step: `r += ${add}`, state: `a 变为 ${finalA}，b 仍是 ${b0}` }
      ],
      steps: [
        `<code>r</code> 绑定到 <code>a</code> 后无法换绑。`,
        `<code>r = b</code> 把 <code>a</code> 改为 <code>${b0}</code>，再加 <code>${add}</code> 变成 <code>${finalA}</code>，<code>b</code> 不变。`
      ],
      pitfall: '引用不是指针，不能重新指向其他变量。'
    };
  }

  // 6. C++ 范围 for 结合 vector 动态题
  function genVectorRange() {
    const v0 = randInt(2, 7);
    const v1 = randInt(3, 9);
    const v2 = randInt(4, 8);
    const add = randInt(2, 5);
    const ans = `${v0 + add} ${v1 + add} ${v2 + add}`;
    const built = buildUniqueOptions(ans, [
      `${v0 * 2 + add} ${v1 * 2 + add} ${v2 * 2 + add}`,
      `${v0} ${v1} ${v2}`,
      `${v0 * 2} ${v1 * 2} ${v2 * 2}`,
      `${v0 + add} ${v1} ${v2 + add}`
    ]);
    return {
      id: `dyn_vec_for_${Date.now()}_${randInt(10, 99)}`,
      cat: 'cpp_stl',
      type: 'output',
      diff: '基础',
      sub: 'vector 范围 for 值与引用（动态）',
      filename: 'dyn_vec_for.cpp',
      dynamic: true,
      prompt: '下面两个循环对 vector 做了操作，最终输出是什么？',
      code: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    vector<int> v = {${v0}, ${v1}, ${v2}};
    for (auto x : v)  x *= 2;
    for (auto &x : v) x += ${add};
    cout << v[0] << " " << v[1] << " " << v[2];
    return 0;
}`,
      options: built.options,
      answer: built.answer,
      answerText: ans,
      hint: '没加 & 的范围 for 改的是副本，只有加了 & 才会改原 vector。',
      steps: [
        `第一层 <code>for (auto x : v)</code> 没有引用符 <code>&</code>，<code>x *= 2</code> 对 <code>v</code> 无效。`,
        `第二层 <code>for (auto &x : v)</code> 让每个元素加 <code>${add}</code>，得到 <code>${ans}</code>。`
      ],
      pitfall: '想在范围 for 中原地修改元素，一定要写 auto &x！'
    };
  }

  // 7. C++ string substr 动态题
  function genStringSubstr() {
    const words = ['PROGRAMMING', 'VISUALSTUDIO', 'ALGORITHMS', 'DATASTRUCT'];
    const s = words[randInt(0, words.length - 1)];
    const pos = randInt(1, 4);
    const len = randInt(3, 5);
    const ans = s.slice(pos, pos + len);
    const wrongEnd = pos < len ? s.slice(pos, len) : s.slice(pos - 1, pos - 1 + len);
    const built = buildUniqueOptions(ans, [
      wrongEnd || s.slice(pos, pos + 2),
      s.slice(pos - 1, pos - 1 + len),
      s.slice(pos, pos + len - 1),
      s.slice(pos + 1, pos + 1 + len)
    ]);
    return {
      id: `dyn_substr_${Date.now()}_${randInt(10, 99)}`,
      cat: 'cpp_stl',
      type: 'output',
      diff: '基础',
      sub: 'string::substr(pos, len)（动态）',
      filename: 'dyn_substr.cpp',
      dynamic: true,
      prompt: '下面 C++ 字符串截取代码输出什么？',
      code: `#include <iostream>
#include <string>
using namespace std;
int main() {
    string s = "${s}";
    cout << s.substr(${pos}, ${len});
    return 0;
}`,
      options: built.options,
      answer: built.answer,
      answerText: ans,
      hint: `下标从 0 数起，第 ${pos} 个字符是 '${s[pos]}'，往后取 ${len} 个字符。`,
      steps: [
        `下标 <code>${pos}</code> 对应字符 <code>'${s[pos]}'</code>。`,
        `C++ 的 <code>substr(${pos}, ${len})</code> 第二个参数是长度 <code>${len}</code>，截取结果为 <code>${ans}</code>。`
      ],
      pitfall: '牢记 C++ substr(起点, 长度)，不是 (起点, 终点)！'
    };
  }

  // 8. C++ 类 static 计数与作用域析构动态题
  function genStaticOop() {
    const base = randInt(1, 5);
    const inside = randInt(1, 3);
    const peak = base + inside;
    const after = base;
    const ans = `${peak} ${after}`;
    const built = buildUniqueOptions(ans, [
      `${peak} ${peak}`,
      `${base} ${base}`,
      `${inside} ${base}`,
      `${peak} 0`
    ]);
    return {
      id: `dyn_oop_cnt_${Date.now()}_${randInt(10, 99)}`,
      cat: 'cpp_oop',
      type: 'output',
      diff: '基础',
      sub: '类数组构造/析构与 static 计数（动态）',
      filename: 'dyn_oop.cpp',
      dynamic: true,
      prompt: '下面代码用静态成员统计当前存活对象数，输出结果是什么？',
      code: `#include <iostream>
using namespace std;
class Obj {
public:
    static int alive;
    Obj()  { alive++; }
    ~Obj() { alive--; }
};
int Obj::alive = 0;
int main() {
    Obj a[${base}];
    {
        Obj b[${inside}];
        cout << Obj::alive << " ";
    }
    cout << Obj::alive;
    return 0;
}`,
      options: built.options,
      answer: built.answer,
      answerText: ans,
      hint: '对象数组有几个元素就调用几次构造函数；离开花括号时数组内所有元素都会依次析构。',
      steps: [
        `定义 <code>Obj a[${base}]</code> 触发 ${base} 次构造，<code>alive = ${base}</code>。`,
        `内层块定义 <code>Obj b[${inside}]</code> 后 <code>alive = ${peak}</code> 并打印；出块时 <code>b</code> 的 ${inside} 个对象全部析构，<code>alive</code> 回到 <code>${after}</code>。`
      ],
      pitfall: '局部对象数组的生命周期严格绑定在所在花括号作用域内。'
    };
  }

  // 9. map 下标累加统计动态题
  function genMapCount() {
    const keys = ['A', 'B', 'C'];
    const k1 = keys[randInt(0, 2)];
    const add1 = randInt(2, 6);
    const add2 = randInt(3, 7);
    const other = k1 === 'A' ? 'B' : 'A';
    const ans = `${add1 + add2} 2`;
    const built = buildUniqueOptions(ans, [
      `${add1 + add2} 1`,
      `${add2} 2`,
      `${add1} 2`,
      `${add1 + add2} 3`
    ]);
    return {
      id: `dyn_map_${Date.now()}_${randInt(10, 99)}`,
      cat: 'cpp_stl',
      type: 'output',
      diff: '提高',
      sub: 'map 默认初始化与自动插入（动态）',
      filename: 'dyn_map.cpp',
      dynamic: true,
      prompt: '观察下面 map 的下标访问，运行后输出什么？',
      code: `#include <iostream>
#include <map>
#include <string>
using namespace std;
int main() {
    map<string, int> mp;
    mp["${k1}"] += ${add1};
    mp["${k1}"] += ${add2};
    int t = mp["${other}"];
    cout << mp["${k1}"] << " " << mp.size();
    return 0;
}`,
      options: built.options,
      answer: built.answer,
      answerText: ans,
      hint: `读取 mp["${other}"] 时即使没赋值，也会悄悄插入一个值为 0 的键！`,
      steps: [
        `对 <code>mp["${k1}"]</code> 两次 <code>+=</code>，从默认 0 累加到 <code>${add1 + add2}</code>。`,
        `<code>int t = mp["${other}"];</code> 触发默认插入 <code>{"${other}", 0}</code>，所以 <code>mp.size()</code> 变为 <code>2</code>。`
      ],
      pitfall: 'map 的 [] 适合用来写计数统计（如 mp[x]++），但不适合用来做只读查询（只读请用 count/find）。'
    };
  }

  // 10. 二分查找循环轮数动态题
  function genBinarySearch() {
    const start = randInt(2, 6);
    const step = randInt(3, 6);
    const arr = [];
    for (let i = 0; i < 7; i++) arr.push(start + i * step);
    const targetIdx = randInt(0, 6);
    const target = arr[targetIdx];
    let l = 0, r = 6, cnt = 0;
    const trace = [];
    while (l <= r) {
      cnt++;
      const m = l + Math.floor((r - l) / 2);
      trace.push({ step: `第 ${cnt} 轮`, state: `l=${l}, r=${r}, mid=${m}, a[mid]=${arr[m]}` });
      if (arr[m] === target) break;
      else if (arr[m] < target) l = m + 1;
      else r = m - 1;
    }
    const ans = `${cnt} ${targetIdx}`;
    const built = buildUniqueOptions(ans, [
      `${cnt + 1} ${targetIdx}`,
      `${Math.max(1, cnt - 1)} ${targetIdx}`,
      `${cnt} ${Math.min(6, targetIdx + 1)}`,
      `${cnt + 2} ${targetIdx}`
    ]);
    return {
      id: `dyn_bs_${Date.now()}_${randInt(10, 99)}`,
      cat: 'sort_multifile',
      type: 'output',
      diff: '基础',
      sub: '二分查找比较轮数与命中下标（动态）',
      filename: 'dyn_bsearch.c',
      dynamic: true,
      prompt: `在有序数组中二分查找 target = ${target}，输出“比较轮数 命中下标”：`,
      code: `#include <stdio.h>
int main() {
    int a[7] = {${arr.join(', ')}};
    int l = 0, r = 6, cnt = 0, pos = -1;
    while (l <= r) {
        cnt++;
        int m = l + (r - l) / 2;
        if (a[m] == ${target}) { pos = m; break; }
        else if (a[m] < ${target}) l = m + 1;
        else r = m - 1;
    }
    printf("%d %d", cnt, pos);
    return 0;
}`,
      options: built.options,
      answer: built.answer,
      answerText: ans,
      hint: '第一轮 mid 一定是 3，看目标在左边还是右边，依次折半。',
      trace,
      steps: [
        `目标值 <code>${target}</code> 位于下标 <code>${targetIdx}</code>。`,
        `按闭区间二分每轮折半，共比较 <code>${cnt}</code> 轮命中，输出 <code>${ans}</code>。`
      ],
      pitfall: '7 个元素的有序数组二分查找最多只需要 3 轮比较（2^3 - 1 = 7）。'
    };
  }

  // 11. 选择排序第一趟动态题
  function genSelectPass1() {
    const orig = shuffle([3, 4, 5, 6, 7, 8, 9, 11]).slice(0, 5);
    const a = orig.slice();
    let minIdx = 0;
    for (let i = 1; i < a.length; i++) if (a[i] < a[minIdx]) minIdx = i;
    [a[0], a[minIdx]] = [a[minIdx], a[0]];
    const ans = a.join(' ');
    const sorted = orig.slice().sort((x, y) => x - y).join(' ');
    const bub = orig.slice();
    for (let j = 0; j < 4; j++) if (bub[j] > bub[j + 1]) [bub[j], bub[j + 1]] = [bub[j + 1], bub[j]];
    const sw01 = orig.slice();
    [sw01[0], sw01[1]] = [sw01[1], sw01[0]];
    const swLast = orig.slice();
    [swLast[0], swLast[4]] = [swLast[4], swLast[0]];
    const swMid = a.slice();
    [swMid[1], swMid[2]] = [swMid[2], swMid[1]];
    const built = buildUniqueOptions(ans, [
      sorted,
      bub.join(' '),
      orig.join(' '),
      sw01.join(' '),
      swMid.join(' '),
      swLast.join(' '),
      orig.slice().reverse().join(' '),
      [a[0], ...orig.filter((_, idx) => idx !== minIdx)].join(' ')
    ]);
    return {
      id: `dyn_sel_${Date.now()}_${randInt(10, 99)}`,
      cat: 'sort_multifile',
      type: 'output',
      diff: '基础',
      sub: '选择排序第一趟推演（动态）',
      filename: 'dyn_select.c',
      dynamic: true,
      prompt: '对下面数组做升序选择排序，【第一趟】把最小值换到下标 0 后，数组序列是？',
      code: `#include <stdio.h>
int main() {
    int a[5] = {${orig.join(', ')}};
    int m = 0;
    for (int j = 1; j < 5; j++) if (a[j] < a[m]) m = j;
    int t = a[0]; a[0] = a[m]; a[m] = t;
    for (int i = 0; i < 5; i++) printf(i ? " %d" : "%d", a[i]);
    return 0;
}`,
      options: built.options,
      answer: built.answer,
      answerText: ans,
      hint: `先找整个数组最小值 ${orig[minIdx]}（在下标 ${minIdx}），只做这一次直接互换！`,
      steps: [
        `最小值是 <code>a[${minIdx}] = ${orig[minIdx]}</code>。`,
        `直接把 <code>a[0]</code>（${orig[0]}）和 <code>a[${minIdx}]</code> 互换，其余元素不动，得到 <code>${ans}</code>。`
      ],
      pitfall: '选择排序第一趟只换一次，别把中间元素全往右顺移！'
    };
  }

  // 12. 结构体值传递 vs 指针传递动态题
  function genStructPass() {
    const x0 = randInt(2, 9);
    const y0 = randInt(10, 19);
    const dx = randInt(3, 8);
    const dy = randInt(4, 9);
    const ans = `${x0} ${y0 + dy}`;
    const built = buildUniqueOptions(ans, [
      `${x0 + dx} ${y0 + dy}`,
      `${x0 + dx} ${y0}`,
      `${x0} ${y0}`,
      `${y0 + dy} ${x0}`
    ]);
    return {
      id: `dyn_sp_${Date.now()}_${randInt(10, 99)}`,
      cat: 'array_struct',
      type: 'output',
      diff: '基础',
      sub: '结构体按值传参 vs 指针传参（动态）',
      filename: 'dyn_struct_pass.c',
      dynamic: true,
      prompt: '运行下面结构体传参代码，输出是什么？',
      code: `#include <stdio.h>
struct Pt { int x, y; };
void fVal(struct Pt p)  { p.x += ${dx}; }
void fPtr(struct Pt *p) { p->y += ${dy}; }
int main() {
    struct Pt a = {${x0}, ${y0}};
    fVal(a);
    fPtr(&a);
    printf("%d %d", a.x, a.y);
    return 0;
}`,
      options: built.options,
      answer: built.answer,
      answerText: ans,
      hint: 'fVal 传值只改副本；fPtr 传地址才会真改 a.y。',
      steps: [
        `<code>fVal(a)</code> 修改的是形参副本，<code>a.x</code> 保持 <code>${x0}</code>。`,
        `<code>fPtr(&a)</code> 通过指针把 <code>a.y</code> 改为 <code>${y0 + dy}</code>，输出 <code>${ans}</code>。`
      ],
      pitfall: '结构体不会像数组一样自动退化成指针，想在函数里修改原结构体必须传指针或 C++ 引用！'
    };
  }

  // 13. 类链式调用动态题
  function genOopChain() {
    const init = randInt(2, 6);
    const a = randInt(2, 5);
    const b = randInt(2, 4);
    const c = randInt(1, 5);
    const res = (init + a) * b - c;
    const ans = String(res);
    const built = buildUniqueOptions(ans, [
      String(init + a * b - c),
      String(init),
      String((init + a) * b + c),
      String(init + a)
    ]);
    return {
      id: `dyn_chain_${Date.now()}_${randInt(10, 99)}`,
      cat: 'cpp_oop',
      type: 'output',
      diff: '基础',
      sub: 'this 指针链式调用计算（动态）',
      filename: 'dyn_chain.cpp',
      dynamic: true,
      prompt: '追踪下面返回 *this 的链式调用，最终输出是多少？',
      code: `#include <iostream>
using namespace std;
class Calc {
    int v;
public:
    Calc(int x) : v(x) {}
    Calc& add(int x) { v += x; return *this; }
    Calc& mul(int x) { v *= x; return *this; }
    Calc& sub(int x) { v -= x; return *this; }
    int val() const { return v; }
};
int main() {
    Calc c(${init});
    cout << c.add(${a}).mul(${b}).sub(${c}).val();
    return 0;
}`,
      options: built.options,
      answer: built.answer,
      answerText: ans,
      hint: `从左到右按调用顺序依次算：(((${init} + ${a}) * ${b}) - ${c})。`,
      steps: [
        `初值 <code>${init}</code> -> <code>add(${a})</code> 得 <code>${init + a}</code> -> <code>mul(${b})</code> 得 <code>${(init + a) * b}</code> -> <code>sub(${c})</code> 得 <code>${res}</code>。`
      ],
      pitfall: '成员函数返回 Calc& 才能把后续调用都作用在同一个原对象上。'
    };
  }

  // 14. priority_queue 大根堆/小根堆弹出动态题
  function genPriorityQueue() {
    const nums = shuffle([5, 12, 18, 25, 31, 40, 52]).slice(0, 4);
    const isMin = randInt(0, 1) === 1;
    const sorted = nums.slice().sort((x, y) => isMin ? x - y : y - x);
    const ans = `${sorted[0]} ${sorted[1]}`;
    const rev = nums.slice().sort((x, y) => isMin ? y - x : x - y);
    const built = buildUniqueOptions(ans, [
      `${rev[0]} ${rev[1]}`,
      `${nums[0]} ${nums[1]}`,
      `${nums[3]} ${nums[2]}`,
      `${sorted[1]} ${sorted[2]}`
    ]);
    const decl = isMin
      ? 'priority_queue<int, vector<int>, greater<int>> pq;'
      : 'priority_queue<int> pq;';
    return {
      id: `dyn_pq_${Date.now()}_${randInt(10, 99)}`,
      cat: 'cpp_stl',
      type: 'output',
      diff: isMin ? '提高' : '基础',
      sub: isMin ? 'priority_queue 小根堆弹出（动态）' : 'priority_queue 大根堆弹出（动态）',
      filename: 'dyn_pq.cpp',
      dynamic: true,
      prompt: '观察优先队列的声明方式，连续取堆顶并弹出后输出什么？',
      code: `#include <iostream>
#include <queue>
#include <functional>
#include <vector>
using namespace std;
int main() {
    ${decl}
    for (int x : {${nums.join(', ')}}) pq.push(x);
    int a = pq.top(); pq.pop();
    int b = pq.top();
    cout << a << " " << b;
    return 0;
}`,
      options: built.options,
      answer: built.answer,
      answerText: ans,
      hint: isMin ? '带 greater<int> 的是小根堆，最小的先出堆！' : '默认 priority_queue 是大根堆，最大的先出堆！',
      steps: [
        isMin ? `小根堆按从小到大出堆：前两个最小元素是 <code>${sorted[0]}</code> 和 <code>${sorted[1]}</code>。` : `默认大根堆按从大到小出堆：前两个最大元素是 <code>${sorted[0]}</code> 和 <code>${sorted[1]}</code>。`
      ],
      pitfall: '区分：默认 priority_queue 最大值在顶；加上 vector<int>, greater<int> 才是最小值在顶！'
    };
  }

  // 15. C 基础：移位 + 整除/取模动态题
  function genCBasicBitMath() {
    const a = randInt(2, 9);
    const shift = randInt(1, 3);
    const b = randInt(15, 45);
    const d = randInt(3, 7);
    const v1 = a << shift;
    const v2 = Math.floor(b / d);
    const v3 = b % d;
    const ans = `${v1} ${v2} ${v3}`;
    const built = buildUniqueOptions(ans, [
      `${a * shift} ${v2} ${v3}`,
      `${v1} ${v3} ${v2}`,
      `${a << (shift + 1)} ${v2} ${v3}`,
      `${v1} ${v2 + 1} ${v3}`
    ]);
    return {
      id: `dyn_cb_${Date.now()}_${randInt(10, 99)}`,
      lang: 'c',
      cat: 'c_basic',
      type: 'output',
      diff: '基础',
      sub: '左移、整除与取模速算（动态）',
      filename: 'dyn_cbasic.c',
      dynamic: true,
      prompt: '心算下面 C 语言位运算与整除取模的输出结果：',
      code: `#include <stdio.h>
int main() {
    int a = ${a}, b = ${b};
    printf("%d %d %d", a << ${shift}, b / ${d}, b % ${d});
    return 0;
}`,
      options: built.options,
      answer: built.answer,
      answerText: ans,
      hint: `正数左移 ${shift} 位就是乘以 ${1 << shift}；整数除法直接舍弃小数。`,
      steps: [
        `<code>${a} &lt;&lt; ${shift} = ${a} × ${1 << shift} = ${v1}</code>。`,
        `<code>${b} / ${d} = ${v2}</code>，余数 <code>${b} % ${d} = ${v3}</code>，输出 <code>${ans}</code>。`
      ],
      pitfall: '左移 k 位是乘 2^k，不是乘 k！'
    };
  }

  // 16. C++ 模板实例化与默认参数动态题
  function genCppTemplate() {
    const x = randInt(3, 12);
    const y = randInt(4, 15);
    const k = randInt(2, 4);
    const res = (x + y) * k;
    const ans = String(res);
    const built = buildUniqueOptions(ans, [
      String(x + y * k),
      String(x * k + y),
      String((x + y) * (k + 1)),
      String(x + y)
    ]);
    return {
      id: `dyn_tpl_${Date.now()}_${randInt(10, 99)}`,
      lang: 'cpp',
      cat: 'cpp_template',
      type: 'output',
      diff: '基础',
      sub: '非类型模板参数计算（动态）',
      filename: 'dyn_tpl.cpp',
      dynamic: true,
      prompt: '推演下面带非类型模板参数 K 的函数模板输出：',
      code: `#include <iostream>
using namespace std;
template <typename T, int K = ${k}>
T scaleSum(T a, T b) {
    return (a + b) * K;
}
int main() {
    cout << scaleSum(${x}, ${y});
    return 0;
}`,
      options: built.options,
      answer: built.answer,
      answerText: ans,
      hint: `T 自动推导为 int，K 使用默认编译期常量 ${k}，计算 (${x} + ${y}) * ${k}。`,
      steps: [
        `调用 <code>scaleSum(${x}, ${y})</code> 实例化出 <code>T=int, K=${k}</code>，计算 <code>(${x} + ${y}) * ${k} = ${res}</code>。`
      ],
      pitfall: '非类型模板参数也可以带默认值，且必须在编译期确定。'
    };
  }

  // 17. C++ istringstream 拆行求和动态题
  function genCppSstream() {
    const n1 = randInt(5, 20);
    const n2 = randInt(6, 25);
    const n3 = randInt(4, 18);
    const sum = n1 + n2 + n3;
    const ans = `3 ${sum}`;
    const built = buildUniqueOptions(ans, [
      `3 ${n1 + n2}`,
      `2 ${sum}`,
      `3 ${sum + 1}`,
      `1 ${n1}`
    ]);
    return {
      id: `dyn_ss_${Date.now()}_${randInt(10, 99)}`,
      lang: 'cpp',
      cat: 'cpp_io_exc',
      type: 'output',
      diff: '基础',
      sub: 'istringstream 拆数字计数与求和（动态）',
      filename: 'dyn_iss.cpp',
      dynamic: true,
      prompt: '下面用 istringstream 统计字符串中整数个数和总和，输出什么？',
      code: `#include <iostream>
#include <sstream>
#include <string>
using namespace std;
int main() {
    istringstream iss("${n1} ${n2} ${n3}");
    int x, cnt = 0, sum = 0;
    while (iss >> x) { cnt++; sum += x; }
    cout << cnt << " " << sum;
    return 0;
}`,
      options: built.options,
      answer: built.answer,
      answerText: ans,
      hint: `字符串里有 3 个以空格隔开的整数：${n1}、${n2}、${n3}。`,
      steps: [
        `循环读入 3 次（<code>cnt = 3</code>），累加 <code>${n1} + ${n2} + ${n3} = ${sum}</code>，输出 <code>${ans}</code>。`
      ],
      pitfall: '用 istringstream 拆空格分隔的一行数字，比手写字符转整数安全省事得多！'
    };
  }

  const generatorsByCat = {
    c_basic: [genCBasicBitMath],
    pointer: [genPointerInc, genPointerOffset],
    array_struct: [genStructAlign, genStructPass],
    sort_multifile: [genBubblePass1, genSelectPass1, genBinarySearch],
    cpp_ref: [genCppRef],
    cpp_oop: [genStaticOop, genOopChain],
    cpp_template: [genCppTemplate],
    cpp_io_exc: [genCppSstream],
    cpp_stl: [genVectorRange, genStringSubstr, genMapCount, genPriorityQueue]
  };

  const C_CATS = new Set(['c_basic', 'pointer', 'array_struct', 'sort_multifile', 'c_file_mem']);
  const CPP_CATS = new Set(['cpp_ref', 'cpp_oop', 'cpp_poly', 'cpp_template', 'cpp_io_exc', 'cpp_stl']);

  function generate(cat, lang) {
    let pool = [];
    if (cat === 'all') {
      Object.entries(generatorsByCat).forEach(([k, arr]) => {
        if (lang === 'c' && !C_CATS.has(k)) return;
        if (lang === 'cpp' && !CPP_CATS.has(k)) return;
        pool = pool.concat(arr);
      });
    } else if (generatorsByCat[cat]) {
      pool = generatorsByCat[cat];
    }
    if (!pool.length) return null;
    const fn = pool[Math.floor(Math.random() * pool.length)];
    return fn();
  }

  return { generate, generatorsByCat };
})();
