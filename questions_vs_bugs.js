// Visual Studio 实战找 Bug 闯关题库（支持直接点击代码行定位 Bug！）
window.CPP_QUESTIONS_VS_BUGS = [
  {
    id: 'bug_01',
    cat: 'vs_bug',
    type: 'bug',
    diff: '基础',
    sub: '返回局部变量地址（悬空指针）',
    filename: 'dangling_ret.c',
    prompt: '在 Visual Studio 调试运行时，打印出来的不是 42 而是乱码或警告 C4172。请先点击有 Bug 的代码行，再选出正确原因与改法！',
    vsSymptom: 'warning C4172: 返回局部变量或临时变量的地址: x\n运行结果不稳定或打印随机垃圾值',
    code: `#include <stdio.h>
int* makeNum() {
    int x = 42;
    return &x;
}
int main() {
    int *p = makeNum();
    printf("%d", *p);
    return 0;
}`,
    bugLines: [4],
    options: [
      '第 4 行返回了栈上局部变量 x 的地址；函数返回后 x 已销毁，应直接按值返回 int 或用动态内存/传出参数',
      '第 7 行 int *p 不能接收函数返回值，必须改成 int p',
      '第 8 行 printf 格式符错了，应该用 %p 打印 *p',
      '第 3 行局部变量 x 不能在函数里赋值为 42'
    ],
    answer: 0,
    answerText: 'Bug 在第 4 行：返回局部变量地址导致悬空指针',
    fixDiff: {
      before: 'int* makeNum() {\n    int x = 42;\n    return &x; // 错误：栈内存马上释放\n}',
      after: 'int makeNum() {\n    int x = 42;\n    return x;  // 正确：直接按值返回\n}'
    },
    trace: [
      { step: '进入 makeNum', state: '在栈帧里创建局部变量 x = 42' },
      { step: 'return &x', state: '函数返回，makeNum 栈帧立刻回收，返回的指针变成悬空指针' },
      { step: 'printf("%d", *p)', state: '解引用已释放的栈内存 -> 未定义行为！' }
    ],
    steps: [
      '局部变量 <code>x</code> 存放在 <code>makeNum</code> 的栈帧里，函数一 <code>return</code> 这块内存就不归你管了。',
      '主函数拿到的指针 <code>p</code> 指向一块失效的栈空间，属于典型的<strong>悬空指针（dangling pointer）</strong>。',
      '修复：直接按值返回 <code>int</code>，或在需要返回数组/大对象时用 C++ 的 <code>std::vector</code> / <code>std::string</code>。'
    ],
    pitfall: 'VS 给出 warning C4172 时千万别无视，99% 会在线上或 Release 模式下崩溃！'
  },
  {
    id: 'bug_02',
    cat: 'vs_bug',
    type: 'bug',
    diff: '基础',
    sub: '数组下标越界（off-by-one）',
    filename: 'oob_loop.c',
    prompt: 'VS Debug 模式下运行到结束时弹出红色报错框 "Stack around the variable a was corrupted"。点出出错的行！',
    vsSymptom: 'Run-Time Check Failure #2 - Stack around the variable \'a\' was corrupted.',
    code: `#include <stdio.h>
int main() {
    int a[5];
    for (int i = 0; i <= 5; i++) {
        a[i] = i * 10;
    }
    printf("%d", a[4]);
    return 0;
}`,
    bugLines: [4],
    options: [
      '第 4 行条件写成 i <= 5，当 i=5 时写入 a[5] 越界破坏了栈帧；应改成 i < 5',
      '第 3 行数组 a[5] 没有初始化，不能直接赋值',
      '第 5 行 i * 10 发生了整数溢出',
      '第 7 行应该打印 a[5] 而不是 a[4]'
    ],
    answer: 0,
    answerText: 'Bug 在第 4 行：循环上限多写了等号导致 a[5] 越界写栈',
    fixDiff: {
      before: 'for (int i = 0; i <= 5; i++) {',
      after: 'for (int i = 0; i < 5; i++) {'
    },
    steps: [
      '长度为 5 的数组合法下标是 <code>0, 1, 2, 3, 4</code>，没有 <code>a[5]</code>。',
      '<code>i = 5</code> 时往 <code>a[5]</code> 写入 <code>50</code>，踩坏了 VS Debug 在数组末尾放的栈保护哨兵，导致程序退出时弹出 Stack corrupted。'
    ],
    pitfall: '在 VS 里看到 "Stack around the variable X was corrupted"，第一反应就是查数组 X 有没有下标越界（多半是 <= n）！'
  },
  {
    id: 'bug_03',
    cat: 'vs_bug',
    type: 'bug',
    diff: '基础',
    sub: 'VS 专属 C4996 scanf 安全报错与漏取地址 &',
    filename: 'scanf_bug.c',
    prompt: '除了 VS 的 C4996 提示外，这段代码即使允许了 scanf 运行，输入数字后也会立刻崩溃（0xC0000005）！点出致命行！',
    vsSymptom: '引发了异常: 写入访问权限冲突 (0xC0000005)。',
    code: `#define _CRT_SECURE_NO_WARNINGS
#include <stdio.h>
int main() {
    int n = 0;
    scanf("%d", n);
    printf("n = %d", n);
    return 0;
}`,
    bugLines: [5],
    options: [
      '第 5 行 scanf 漏了取地址符 &，把值 0 当成内存地址 0x00000000 写入导致崩溃；应写 scanf("%d", &n)',
      '第 1 行 _CRT_SECURE_NO_WARNINGS 拼写错误',
      '第 4 行 n 不能初始化为 0',
      '第 6 行 printf 里也必须写成 &n'
    ],
    answer: 0,
    answerText: 'Bug 在第 5 行：scanf 漏写 & 导致往 0 地址写入崩溃',
    fixDiff: {
      before: 'scanf("%d", n);',
      after: 'scanf("%d", &n);'
    },
    steps: [
      '<code>scanf</code> 需要的是变量在内存中的<strong>地址</strong>，以便把键盘读到的数存进去。',
      '这里传了 <code>n</code> 的值 <code>0</code>，相当于让 <code>scanf</code> 往空地址 <code>0x00000000</code> 写数据，立刻触发 <code>0xC0000005</code> 访问冲突。'
    ],
    pitfall: '用 scanf 时，int/double/char 都要加 &，只有字符数组名 s 本身已经是地址不需要加 &。'
  },
  {
    id: 'bug_04',
    cat: 'vs_bug',
    type: 'bug',
    diff: '基础',
    sub: '修改字符串字面量（只读常量区崩溃）',
    filename: 'ro_str.c',
    prompt: '程序编译勉强通过（或报 const 警告），但一运行到某行立刻崩出 0xC0000005 写入访问冲突！点出那一行。',
    vsSymptom: '引发了异常: 写入访问权限冲突 (0xC0000005)。',
    code: `#include <stdio.h>
int main() {
    char *s = "hello";
    s[0] = 'H';
    printf("%s", s);
    return 0;
}`,
    bugLines: [3, 4],
    options: [
      '第 3-4 行："hello" 存放在只读常量区，不能通过指针 s[0] 修改；要改内容应定义成字符数组 char s[] = "hello";',
      '第 4 行单引号 \'H\' 应该改成双引号 "H"',
      '第 5 行 printf 应该写成 *s',
      'char* 指针不能用下标 s[0] 访问'
    ],
    answer: 0,
    answerText: 'Bug 在第 3-4 行：试图修改只读区字符串字面量',
    fixDiff: {
      before: 'char *s = "hello";\ns[0] = \'H\';',
      after: 'char s[] = "hello"; // 拷贝到可写的栈数组\ns[0] = \'H\';'
    },
    steps: [
      '字符串字面量 <code>"hello"</code> 存储在程序的只读常量段，操作系统禁止往这块内存写数据。',
      '在 C++ 中 <code>char *s = "hello";</code> 直接编译报错（必须写 <code>const char *s</code>）；如果要改字符，应改为 <code>char s[] = "hello";</code> 或 C++ 的 <code>std::string</code>。'
    ],
    pitfall: '指向字符串字面量的指针永远加 const（const char*）；需要改动内容就用 char s[] 或 std::string。'
  },
  {
    id: 'bug_05',
    cat: 'vs_bug',
    type: 'bug',
    diff: '基础',
    sub: '野指针未初始化直接解引用',
    filename: 'wild_ptr.c',
    prompt: 'VS 报错误 C4700（使用了未初始化的局部变量 p）或运行崩溃，点出根本原因所在行！',
    vsSymptom: 'error C4700: 使用了未初始化的局部变量“p”',
    code: `#include <stdio.h>
int main() {
    int *p;
    *p = 100;
    printf("%d", *p);
    return 0;
}`,
    bugLines: [3, 4],
    options: [
      '第 3-4 行：指针 p 未指向任何有效变量（野指针）就直接 *p = 100 写入；应先让 p 指向一个真实 int 变量如 int x; int *p = &x;',
      '第 4 行应该写成 p = 100;',
      '第 3 行指针必须写成 int* p = 0; 然后就能直接 *p = 100;',
      '第 5 行不能直接打印 *p'
    ],
    answer: 0,
    answerText: 'Bug 在第 3-4 行：野指针没有指向合法内存就直接解引用写入',
    fixDiff: {
      before: 'int *p;\n*p = 100;',
      after: 'int x = 0;\nint *p = &x;\n*p = 100;'
    },
    steps: [
      '声明 <code>int *p;</code> 只分配了指针变量本身（8 字节），并没有给它分配存放 <code>100</code> 的 <code>int</code> 空间。',
      '注意：即使写成 <code>int *p = nullptr;</code>，直接 <code>*p = 100</code> 同样会空指针崩溃！必须先指向合法变量或 <code>new int</code>。'
    ],
    pitfall: '定义指针两件事：暂时不用先初始化为 nullptr，解引用前先确保它指向了真实存在的内存。'
  },
  {
    id: 'bug_06',
    cat: 'vs_bug',
    type: 'bug',
    diff: '基础',
    sub: '多文件编译 LNK2019 只有声明没写实现',
    filename: 'math_util.h + main.cpp',
    prompt: 'VS 编译 .cpp 全都通过了，但最后链接时跳出红色 LNK2019！点出问题所在！',
    vsSymptom: 'error LNK2019: 无法解析的外部符号 "int __cdecl square(int)"，函数 main 中引用了该符号',
    code: `// === math_util.h ===
#pragma once
int square(int x);

// === math_util.cpp ===
#include "math_util.h"
int sqaure(int x) { return x * x; }

// === main.cpp ===
#include <iostream>
#include "math_util.h"
int main() {
    std::cout << square(5);
    return 0;
}`,
    bugLines: [7],
    options: [
      '第 7 行 math_util.cpp 里把函数名拼错成了 sqaure，导致链接器找不到 square(int) 的实现',
      '第 2 行 #pragma once 导致头文件失效',
      '第 13 行调用 square(5) 缺少命名空间 std::',
      '第 6 行 math_util.cpp 不应该包含 math_util.h'
    ],
    answer: 0,
    answerText: 'Bug 在第 7 行：.cpp 实现函数名拼写成了 sqaure，引发 LNK2019',
    fixDiff: {
      before: 'int sqaure(int x) { return x * x; }',
      after: 'int square(int x) { return x * x; }'
    },
    steps: [
      '<code>LNK2019</code>（无法解析的外部符号）永远说明：<strong>你声明并调用了它，但链接器在所有 .cpp 里没找到完全一致的定义</strong>。',
      '常见诱因有三种：① 函数名/参数类型拼错（如本题 <code>sqaure</code>）；② 写了 <code>.cpp</code> 但忘了添加到 VS 项目中；③ 声明了但根本没写函数体。'
    ],
    pitfall: '在 VS 看到 LNK2019，直接把报错里的函数签名复制出来，对照 .h 声明和 .cpp 定义逐字核对拼写和参数类型！'
  },
  {
    id: 'bug_07',
    cat: 'vs_bug',
    type: 'bug',
    diff: '基础',
    sub: '多文件编译 LNK2005 头文件放函数体',
    filename: 'tool.h + a.cpp + main.cpp',
    prompt: '工程里两个 .cpp 都包含了 tool.h，VS 链接直接红屏 LNK2005！点出引发重定义的那一行。',
    vsSymptom: 'error LNK2005: "int __cdecl add(int,int)" 已经在 a.obj 中定义',
    code: `// === tool.h ===
#pragma once
int add(int a, int b) { return a + b; }

// === a.cpp ===
#include "tool.h"
int foo() { return add(1, 2); }

// === main.cpp ===
#include "tool.h"
int foo();
int main() { return add(3, 4) + foo(); }`,
    bugLines: [3],
    options: [
      '第 3 行把普通函数实现直接写在了 tool.h 中，被两个 .cpp 各自编出一份；应改为只放声明（实现移到 tool.cpp）或加 inline',
      '第 11 行 main.cpp 里不能声明 int foo();',
      '第 2 行应该把 #pragma once 删掉',
      '第 6 行和第 10 行不能同时包含同一个头文件'
    ],
    answer: 0,
    answerText: 'Bug 在第 3 行：头文件中直接定义非 inline 函数导致多文件 LNK2005',
    fixDiff: {
      before: '// tool.h\nint add(int a, int b) { return a + b; }',
      after: '// tool.h\ninline int add(int a, int b) { return a + b; }\n// 或只写 int add(int a, int b); 并把实现放到 tool.cpp'
    },
    steps: [
      '<code>a.cpp</code> 和 <code>main.cpp</code> 各自包含 <code>tool.h</code> 后，编译器在两个 <code>.obj</code> 中各生成了一份 <code>add</code> 的机器码。',
      '链接合并时发现两个同名函数定义，立刻报 <code>LNK2005</code>。'
    ],
    pitfall: '记住口诀：LNK2019 是“找不到定义（少了）”，LNK2005 是“定义重复了（多了）”。'
  },
  {
    id: 'bug_08',
    cat: 'vs_bug',
    type: 'bug',
    diff: '基础',
    sub: 'if 条件误把 == 写成 = 赋值',
    filename: 'assign_in_if.c',
    prompt: '无论输入什么数字，程序总是输出 "猜中了！"。点出悄悄出错的那一行！',
    vsSymptom: '无编译错误（可能仅提示警告），但逻辑永远走 if 分支',
    code: `#include <stdio.h>
int main() {
    int guess = 3;
    if (guess = 7) {
        printf("猜中了！guess=%d", guess);
    } else {
        printf("没猜中");
    }
    return 0;
}`,
    bugLines: [4],
    options: [
      '第 4 行把判断相等 == 误写成了赋值 =，把 guess 改成了 7 且条件恒为真；应写成 if (guess == 7)',
      '第 3 行 guess 应该定义成 const int',
      '第 5 行 printf 里不能输出中文',
      '第 6 行 else 后面漏了条件'
    ],
    answer: 0,
    answerText: 'Bug 在第 4 行：== 误写成 = 赋值表达式',
    fixDiff: {
      before: 'if (guess = 7) {',
      after: 'if (guess == 7) {'
    },
    steps: [
      '赋值表达式 <code>guess = 7</code> 会先把 7 写进 <code>guess</code>，然后整个表达式的值等于 <code>7</code>（非零即真）。',
      '所以 <code>if</code> 分支永远被执行，而且还悄悄改掉了原来的 <code>guess</code>。'
    ],
    pitfall: '防手滑技巧：可以把常量放左边写 if (7 == guess)，万一漏写等号，7 = guess 会立刻编译报错提醒你！'
  },
  {
    id: 'bug_09',
    cat: 'vs_bug',
    type: 'bug',
    diff: '基础',
    sub: 'if / for 语句末尾多写了分号',
    filename: 'extra_semi.c',
    prompt: '明明只想算 1+2+3+4+5 = 15，程序却输出 6！点出害人的分号在哪一行！',
    vsSymptom: '编译通过无报错，输出结果是 6 而不是 15',
    code: `#include <stdio.h>
int main() {
    int sum = 0, i;
    for (i = 1; i <= 5; i++);
    {
        sum += i;
    }
    printf("%d", sum);
    return 0;
}`,
    bugLines: [4],
    options: [
      '第 4 行 for(...) 后面多打了一个分号 ;，导致循环体变成了空语句，等 i 跑到 6 才执行一次 sum += 6',
      '第 3 行 i 没有初始化为 0',
      '第 6 行应该写成 sum = sum + i + 1',
      '第 5 行花括号不能另起一行写'
    ],
    answer: 0,
    answerText: 'Bug 在第 4 行：for 括号后误加了分号导致空循环体',
    fixDiff: {
      before: 'for (i = 1; i <= 5; i++);',
      after: 'for (i = 1; i <= 5; i++)'
    },
    steps: [
      '第 4 行末尾的 <code>;</code> 被当成空循环体，循环空转 5 圈后 <code>i</code> 变成 <code>6</code> 结束。',
      '紧接着的 <code>{ sum += i; }</code> 只是普通代码块，执行一次 <code>sum += 6</code>，最终输出 <code>6</code>。'
    ],
    pitfall: 'for / while / if 的小括号后面绝对不要加分号！如果把 int i 写在 for(...) 内部，VS 还会顺带帮你报第 6 行找不到 i。'
  },
  {
    id: 'bug_10',
    cat: 'vs_bug',
    type: 'bug',
    diff: '提高',
    sub: '无符号 size_t 倒序循环导致死循环！',
    filename: 'unsigned_loop.cpp',
    prompt: '想倒序打印 vector 里的 3 个数，结果一运行程序直接卡死并越界崩溃！点出罪魁祸首行！',
    vsSymptom: '程序死循环 / Debug Assertion Failed: vector subscript out of range',
    code: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    vector<int> v = {10, 20, 30};
    for (size_t i = v.size() - 1; i >= 0; i--) {
        cout << v[i] << " ";
    }
    return 0;
}`,
    bugLines: [6],
    options: [
      '第 6 行 i 是无符号类型 size_t，当 i==0 再执行 i-- 会下溢成极大正数，导致 i >= 0 永远成立并越界！应把 i 改成有符号 int',
      '第 5 行 vector 不能用花括号初始化',
      '第 6 行 v.size() - 1 应该改成 v.size()',
      '第 7 行应该用 v.at(i) 才能倒序打印'
    ],
    answer: 0,
    answerText: 'Bug 在第 6 行：无符号 size_t 减到 0 再减会回绕成超大整数，i >= 0 死循环',
    fixDiff: {
      before: 'for (size_t i = v.size() - 1; i >= 0; i--) {',
      after: 'for (int i = (int)v.size() - 1; i >= 0; i--) {'
    },
    steps: [
      '<code>size_t</code> 是无符号整数，永远满足 <code>i >= 0</code>。',
      '当 <code>i == 0</code> 执行 <code>i--</code> 后，<code>i</code> 变成 <code>18446744073709551615</code>（64 位最大值），下一轮访问 <code>v[i]</code> 直接越界崩溃！',
      '而且如果 <code>v</code> 是空的，<code>v.size() - 1</code> 也会立刻下溢，所以强转成 <code>(int)v.size() - 1</code> 最稳妥。'
    ],
    pitfall: '只要循环条件里写了 >= 0 或者涉及减法，循环变量千万别用 size_t / unsigned int！'
  },
  {
    id: 'bug_11',
    cat: 'vs_bug',
    type: 'bug',
    diff: '提高',
    sub: 'std::sort 比较器写 <= 违反严格弱序导致 VS 崩溃',
    filename: 'sort_strict_weak.cpp',
    prompt: '把一堆含重复元素的数组传给 std::sort，VS Debug 直接弹出红色断言 "invalid comparator" 崩溃！点出出错行！',
    vsSymptom: 'Debug Assertion Failed! Expression: invalid comparator',
    code: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
bool cmp(int a, int b) {
    return a >= b;
}
int main() {
    vector<int> v = {3, 1, 3, 3, 2};
    sort(v.begin(), v.end(), cmp);
    return 0;
}`,
    bugLines: [6],
    options: [
      '第 6 行写成了 a >= b，相等时返回 true 违反严格弱序，VS Debug 会直接断言崩溃；必须改成严格大于 return a > b;',
      '第 5 行 cmp 参数必须写成 const int&',
      '第 10 行 sort 不能传普通函数，只能传 lambda',
      '第 9 行 vector 里不能有重复的 3'
    ],
    answer: 0,
    answerText: 'Bug 在第 6 行：sort 比较器必须满足严格弱序（相等时必须返回 false）',
    fixDiff: {
      before: 'bool cmp(int a, int b) {\n    return a >= b;\n}',
      after: 'bool cmp(int a, int b) {\n    return a > b; // 降序写 >，升序写 <，绝对不能带 =\n}'
    },
    steps: [
      'C++ 标准要求 <code>std::sort</code> 的比较器满足<strong>严格弱序</strong>：当 <code>a == b</code> 时，<code>cmp(a, b)</code> 必须返回 <code>false</code>。',
      '写成 <code>a >= b</code> 在遇到相等元素时会让快排指针不断越界；Visual Studio 的 Debug 库特意内置了校验，直接弹出 <code>invalid comparator</code> 抓出这个 Bug。'
    ],
    pitfall: '写 std::sort 比较函数铁律：只写 < 或 >，永远不要写 <= 或 >=！'
  },
  {
    id: 'bug_12',
    cat: 'vs_bug',
    type: 'bug',
    diff: '提高',
    sub: '遍历 vector 时 erase 导致迭代器失效',
    filename: 'erase_iter.cpp',
    prompt: '想删除 vector 里所有偶数，VS Debug 运行立刻弹出 "vector iterator not incrementable"！点出出错行！',
    vsSymptom: 'Debug Assertion Failed! Expression: vector iterator not incrementable',
    code: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    vector<int> v = {1, 2, 4, 5};
    for (auto it = v.begin(); it != v.end(); ++it) {
        if (*it % 2 == 0) {
            v.erase(it);
        }
    }
    return 0;
}`,
    bugLines: [6, 8],
    options: [
      '第 6、8 行：v.erase(it) 会使 it 失效，随后 for 头部 ++it 对失效迭代器自增直接崩；应接收返回值 it = v.erase(it) 且仅在未删除时 ++it',
      '第 7 行 *it % 2 不能用于判断偶数',
      '第 6 行必须用 it < v.end() 不能用 !=',
      'vector 不支持 erase 删除中间元素'
    ],
    answer: 0,
    answerText: 'Bug 在第 6、8 行：erase 后原迭代器失效且还会漏删相邻偶数',
    fixDiff: {
      before: 'for (auto it = v.begin(); it != v.end(); ++it) {\n    if (*it % 2 == 0) v.erase(it);\n}',
      after: 'for (auto it = v.begin(); it != v.end(); ) {\n    if (*it % 2 == 0) it = v.erase(it);\n    else ++it;\n}'
    },
    steps: [
      '调用 <code>v.erase(it)</code> 后，<code>it</code> 立刻失效，再在 <code>for</code> 头部执行 <code>++it</code> 属于未定义行为，VS Debug 直接拦截崩溃。',
      '正确写法：把 <code>++it</code> 移到 <code>else</code> 分支，删除分支写 <code>it = v.erase(it)</code> 接住指向下一个元素的新迭代器。'
    ],
    pitfall: '边遍历边删除容器元素，一定要用 it = c.erase(it) 接返回值，否则既会崩溃又会漏删连续目标！'
  },
  {
    id: 'bug_13',
    cat: 'vs_bug',
    type: 'bug',
    diff: '提高',
    sub: '浅拷贝 + 析构函数导致二次释放崩溃 (Double Free)',
    filename: 'double_free.cpp',
    prompt: '程序跑到 main 结束的 } 时，VS 突然弹出 "Heap Corruption / Invalid Address specified to RtlValidateHeap" 崩溃！点出根源！',
    vsSymptom: '程序退出时堆内存二次释放崩溃（Double Free）',
    code: `#include <iostream>
class Buf {
    int *data;
public:
    Buf(int n) { data = new int[n]; }
    ~Buf()     { delete[] data; }
};
int main() {
    Buf b1(10);
    Buf b2 = b1;
    return 0;
}`,
    bugLines: [10],
    options: [
      '第 10 行 Buf b2 = b1 触发默认浅拷贝，b1.data 与 b2.data 指向同一块堆数组；退出时析构函数把同一块内存 delete[] 了两次',
      '第 6 行析构函数里应该写 delete data; 而不是 delete[] data;',
      '第 5 行 new int[n] 在 n=10 时申请失败',
      '第 10 行不能在 main 里定义两个 Buf 对象'
    ],
    answer: 0,
    answerText: 'Bug 在第 10 行（根源是类缺深拷贝构造）：浅拷贝引发析构二次释放',
    fixDiff: {
      before: '// 缺少自定义拷贝构造，默认只拷贝指针值\nBuf b2 = b1;',
      after: '// 方案 1：改用 std::vector<int> data;（零手动管理内存，最推荐）\n// 方案 2：手写深拷贝构造 Buf(const Buf& o) 重新 new 并拷贝数据'
    },
    steps: [
      '类 <code>Buf</code> 自己写了 <code>~Buf()</code> 释放堆内存，却没写拷贝构造函数。',
      '<code>Buf b2 = b1;</code> 让两个对象的 <code>data</code> 指向同一块内存；<code>main</code> 结束先析构 <code>b2</code> 释放一次，再析构 <code>b1</code> 时二次释放直接崩溃。'
    ],
    pitfall: '大一写 C++ 类最好用 std::vector / std::string 当成员变量，别手动写裸指针 new/delete，天然免疫浅拷贝崩溃！'
  },
  {
    id: 'bug_14',
    cat: 'vs_bug',
    type: 'bug',
    diff: '基础',
    sub: '整数除法悄悄截断小数部分',
    filename: 'int_div.cpp',
    prompt: '想把华氏度 100 转成摄氏度，结果程序输出 0！点出悄悄把分数算成 0 的那一行。',
    vsSymptom: '编译运行无报错，但输出永远是 0',
    code: `#include <iostream>
using namespace std;
int main() {
    double f = 100.0;
    double c = (5 / 9) * (f - 32);
    cout << c;
    return 0;
}`,
    bugLines: [5],
    options: [
      '第 5 行 5 / 9 两个都是整数，执行整数除法结果直接截断为 0！应写成 5.0 / 9.0',
      '第 4 行 double f 不能赋值为 100.0',
      '第 5 行 (f - 32) 里 32 是整数会导致整个结果变 0',
      '第 6 行 cout 输出 double 需要加 %.2f'
    ],
    answer: 0,
    answerText: 'Bug 在第 5 行：整数相除 5 / 9 结果等于 0',
    fixDiff: {
      before: 'double c = (5 / 9) * (f - 32);',
      after: 'double c = (5.0 / 9.0) * (f - 32);'
    },
    steps: [
      '尽管左边接收变量是 <code>double</code>，但右边先算括号里的 <code>5 / 9</code>，两边都是 <code>int</code>，整除得 <code>0</code>。',
      '<code>0 * 68.0</code> 最终等于 <code>0</code>。'
    ],
    pitfall: 'PTA 编程题最爱埋这种坑！凡是要算浮点比例，至少把分子或分母写成 5.0 或 1.0 * a / b。'
  },
  {
    id: 'bug_15',
    cat: 'vs_bug',
    type: 'bug',
    diff: '基础',
    sub: '整型相乘先溢出再存进 long long',
    filename: 'll_overflow.cpp',
    prompt: '已经特意把结果变量 ans 定义成 long long 了，算 100000 × 100000 却还是输出了负数！点出出错行！',
    vsSymptom: '输出 1410065408（而不是 10000000000）',
    code: `#include <iostream>
using namespace std;
int main() {
    int a = 100000, b = 100000;
    long long ans = a * b;
    cout << ans;
    return 0;
}`,
    bugLines: [5],
    options: [
      '第 5 行右边 a * b 还是按 32 位 int 先算完（已经溢出！）才转给 long long；应写成 1LL * a * b 或 (long long)a * b',
      '第 4 行 int 装不下 100000',
      '第 5 行 long long 装不下 10^10',
      '第 6 行 cout 不能直接打印 long long'
    ],
    answer: 0,
    answerText: 'Bug 在第 5 行：int * int 先溢出了，再赋给 long long 为时已晚',
    fixDiff: {
      before: 'long long ans = a * b;',
      after: 'long long ans = 1LL * a * b;'
    },
    steps: [
      '<code>a</code> 和 <code>b</code> 都是 32 位 <code>int</code>（最大约 2.1×10^9），<code>a * b = 10^10</code> 已经超过 <code>int</code> 上限，在赋值前就溢出了。',
      '先乘 <code>1LL</code> 或强转其中一个为 <code>long long</code>，才能触发 64 位乘法。'
    ],
    pitfall: 'PTA 和算法题里只要乘法结果可能超过 2×10^9，第一时间写 1LL * a * b！'
  },
  {
    id: 'bug_16',
    cat: 'vs_bug',
    type: 'bug',
    diff: '基础',
    sub: '字符数组没给末尾 \\0 留位置',
    filename: 'char_null_oob.c',
    prompt: '想存单词 "hello"，数组开了 5 格，VS 直接报错或打印出一长串 "hello烫烫烫烫"！点出问题行。',
    vsSymptom: 'error C2117: "s": 数组界限溢出 / 打印出现“烫烫烫”乱码',
    code: `#include <stdio.h>
int main() {
    char s[5] = {'h', 'e', 'l', 'l', 'o'};
    printf("%s", s);
    return 0;
}`,
    bugLines: [3],
    options: [
      '第 3 行字符数组没有末尾结束符 \'\\0\'，printf("%s") 会一直越界往后读栈内存打出“烫烫烫”；应开 6 格并补 \'\\0\' 或写 char s[] = "hello";',
      '第 4 行应该把 %s 改成 %c',
      '第 3 行不能用单引号初始化 char 数组',
      '第 3 行数组必须定义成 static'
    ],
    answer: 0,
    answerText: 'Bug 在第 3 行：缺少字符串结束符 \\0 导致越界打印“烫烫烫”',
    fixDiff: {
      before: 'char s[5] = {\'h\', \'e\', \'l\', \'l\', \'o\'};',
      after: 'char s[6] = "hello"; // 自动带末尾 \'\\0\''
    },
    steps: [
      'C 字符串必须以 <code>\'\\0\'</code> 结尾，<code>"hello"</code> 需要 <code>5 + 1 = 6</code> 字节。',
      'Visual Studio Debug 模式会把未初始化的栈内存填满 <code>0xCC</code>，GBK 编码里 <code>0xCCCC</code> 正好就是汉字“烫”，这就是经典“烫烫烫”的由来！'
    ],
    pitfall: '在 VS 控制台看到“烫烫烫” = 未初始化栈内存 / 字符串忘写 \\0；看到“屯屯屯” = 未初始化堆内存（0xCDCD）。'
  },
  {
    id: 'bug_17',
    cat: 'vs_bug',
    type: 'bug',
    diff: '基础',
    sub: '用 == 比较两个 C 字符串内容（实为比地址）',
    filename: 'strcmp_bug.c',
    prompt: '两个字符数组内容明明都是 "ok"，程序却总进 else 打印"不相等"！点出出错行！',
    vsSymptom: '编译通过，输出“不相等”',
    code: `#include <stdio.h>
int main() {
    char s1[] = "ok";
    char s2[] = "ok";
    if (s1 == s2) {
        printf("相等");
    } else {
        printf("不相等");
    }
    return 0;
}`,
    bugLines: [5],
    options: [
      '第 5 行 s1 == s2 比较的是两个数组在内存中的首地址（必然不同），不是内容！C 语言必须用 strcmp(s1, s2) == 0',
      '第 3-4 行不能给两个数组赋相同字符串',
      '第 5 行应该写成 *s1 == *s2 就能比较整个字符串',
      '第 6 行漏了 return 0'
    ],
    answer: 0,
    answerText: 'Bug 在第 5 行：C 字符串用 == 是在比地址，必须用 strcmp(s1, s2) == 0',
    fixDiff: {
      before: 'if (s1 == s2) {',
      after: '#include <string.h>\nif (strcmp(s1, s2) == 0) {'
    },
    steps: [
      '<code>s1</code> 和 <code>s2</code> 是栈上两块独立数组，在 <code>==</code> 表达式中退化为各自首地址，永远不相等。',
      'C 语言比较字符串内容必须用 <code>strcmp(s1, s2) == 0</code>；C++ 用 <code>std::string</code> 才可以直接 <code>==</code>。'
    ],
    pitfall: '注意 strcmp 相等时返回的是 0（不是 1）！千万别写成 if (strcmp(s1, s2))。'
  },
  {
    id: 'bug_18',
    cat: 'vs_bug',
    type: 'bug',
    diff: '基础',
    sub: 'new[] 分配的数组用普通 delete 释放',
    filename: 'delete_mismatch.cpp',
    prompt: '代码里有典型的内存释放不配对隐患，在释放类对象数组时极易崩溃！点出那一行。',
    vsSymptom: '未定义行为 / 释放带析构函数的类数组时触发堆损坏崩溃',
    code: `#include <iostream>
#include <string>
using namespace std;
int main() {
    string *arr = new string[3]{"a", "b", "c"};
    cout << arr[1];
    delete arr;
    return 0;
}`,
    bugLines: [7],
    options: [
      '第 7 行对 new[] 申请的数组用了普通 delete，只会析构第一个元素并可能破坏堆结构；必须配对使用 delete[] arr;',
      '第 5 行不能用 new 创建 string 数组',
      '第 6 行 arr[1] 越界了',
      '第 7 行释放完应该把 arr 赋成 1'
    ],
    answer: 0,
    answerText: 'Bug 在第 7 行：new[] 必须配对 delete[]',
    fixDiff: {
      before: 'delete arr;',
      after: 'delete[] arr;'
    },
    steps: [
      '<code>new[]</code> 会在数组前记录元素个数，<code>delete[]</code> 才能把全部 3 个 <code>string</code> 的析构函数都调用完并正确归还堆块。',
      '混用普通 <code>delete</code> 属于未定义行为，VS Debug 下对 <code>string[]</code> 会直接弹出堆校验断言错误。'
    ],
    pitfall: '铁律：new 配 delete，new[] 配 delete[]，malloc 配 free；更好的做法是直接用 std::vector<string>！'
  },
  {
    id: 'bug_19',
    cat: 'vs_bug',
    type: 'bug',
    diff: '基础',
    sub: 'switch 分支漏写 break 导致穿透',
    filename: 'switch_fall.c',
    prompt: '传入等级 1 时本来只想输出 "优秀"，结果屏幕打出了 "优秀良好及格"！点出漏写 break 的位置。',
    vsSymptom: '输出：优秀良好及格',
    code: `#include <stdio.h>
int main() {
    int level = 1;
    switch (level) {
        case 1: printf("优秀");
        case 2: printf("良好");
        case 3: printf("及格"); break;
        default: printf("其他");
    }
    return 0;
}`,
    bugLines: [5, 6],
    options: [
      '第 5、6 行 case 1 和 case 2 末尾漏了 break;，命中 case 1 后一路穿透执行到 case 3 才停',
      '第 4 行 switch 不能判断 int 类型',
      '第 8 行 default 后面也必须写 break 才不会穿透 case 1',
      'case 后面不能直接写 printf'
    ],
    answer: 0,
    answerText: 'Bug 在第 5-6 行：case 分支漏写 break 引发向下穿透',
    fixDiff: {
      before: 'case 1: printf("优秀");\ncase 2: printf("良好");',
      after: 'case 1: printf("优秀"); break;\ncase 2: printf("良好"); break;'
    },
    steps: [
      'C/C++ 的 <code>switch</code> 只是跳转到匹配的 <code>case</code> 标签处，不会自动结束。',
      '缺少 <code>break;</code> 会顺着往下把 <code>case 2</code> 和 <code>case 3</code> 全跑一遍。'
    ],
    pitfall: '每敲完一个 case 先顺手敲上 break;，再去填里面的业务逻辑。'
  },
  {
    id: 'bug_20',
    cat: 'vs_bug',
    type: 'bug',
    diff: '提高',
    sub: 'cin >> 之后紧跟 getline 读到空行！',
    filename: 'cin_getline.cpp',
    prompt: '用户输入 18 后按回车，程序根本不让输入姓名就直接结束了（name 为空）！点出缺少清缓冲区的位置！',
    vsSymptom: '输入年龄按回车后直接跳过姓名输入，输出 name=""',
    code: `#include <iostream>
#include <string>
using namespace std;
int main() {
    int age;
    string name;
    cin >> age;
    getline(cin, name);
    cout << age << ":" << name;
    return 0;
}`,
    bugLines: [7, 8],
    options: [
      '第 7-8 行：cin >> age 只读走数字，把回车符 \\n 留在缓冲区里；紧接着 getline 一见 \\n 就立刻结束读出空串！中间应加 cin.ignore() 或 ws',
      '第 8 行 getline 的参数顺序写反了，应该是 getline(name, cin)',
      '第 6 行 string 不能用 getline 读取',
      '第 7 行应该写成 cin >> age >> "\\n";'
    ],
    answer: 0,
    answerText: 'Bug 在第 7-8 行之间：cin >> 遗留换行符导致 getline 读到空行',
    fixDiff: {
      before: 'cin >> age;\ngetline(cin, name);',
      after: 'cin >> age;\ncin.ignore(numeric_limits<streamsize>::max(), \'\\n\'); // 或 getline(cin >> ws, name);\ngetline(cin, name);'
    },
    steps: [
      '<code>cin >> age</code> 读完 <code>18</code> 就停在换行符 <code>\'\\n\'</code> 前面，没有把它吃掉。',
      '下一行 <code>getline(cin, name)</code> 立刻读到这个残留的 <code>\'\\n\'</code>，误以为用户输入了一个空行直接返回。',
      '最简写法：<code>getline(cin >> ws, name);</code>（跳过前导空白和换行）。'
    ],
    pitfall: 'PTA 含空格字符串输入题最高频的坑！凡是 cin >> / scanf 后面接 getline / fgets，必须先吞掉残留的换行符！'
  },
  {
    id: 'bug_21',
    cat: 'vs_bug',
    type: 'bug',
    diff: '基础',
    sub: '类定义末尾花括号漏写分号',
    filename: 'class_semi.cpp',
    prompt: 'VS 编译报一堆奇怪的错误（如 C2628 "Student" 后面接 "int" 是非法的），其实只少了一个标点！点出出错行！',
    vsSymptom: 'error C2628: “Student”后面接“int”是非法的(是否忘记了“;”?)',
    code: `#include <iostream>
class Student {
public:
    int id;
}
int main() {
    Student s{101};
    return 0;
}`,
    bugLines: [5],
    options: [
      '第 5 行 class / struct 定义的右花括号后面漏了分号 ;，导致编译器把下面的 int main() 误当成类变量声明',
      '第 7 行 Student s{101}; 语法错误',
      '第 4 行类里必须写构造函数',
      '第 6 行 main 函数前面必须加 void'
    ],
    answer: 0,
    answerText: 'Bug 在第 5 行：class / struct 结尾花括号后漏了分号 ;',
    fixDiff: {
      before: 'class Student {\npublic:\n    int id;\n}',
      after: 'class Student {\npublic:\n    int id;\n};'
    },
    steps: [
      'C/C++ 中 <code>struct</code> 和 <code>class</code> 右括号后允许直接跟变量名，因此必须以分号 <code>;</code> 结束定义。',
      '尤其当类放在 <code>.h</code> 头文件里漏了分号时，VS 报错行号往往会指到包含它的 <code>.cpp</code> 第一行，非常迷惑！'
    ],
    pitfall: '看到 C2628 或 .cpp 第一行莫名报语法错，马上打开上一行 #include 的 .h 文件检查末尾有没有少分号！'
  },
  {
    id: 'bug_22',
    cat: 'vs_bug',
    type: 'bug',
    diff: '提高',
    sub: '头文件相互包含未用前置声明或防卫宏',
    filename: 'point.h + main.cpp',
    prompt: '没有加 #pragma once 的头文件被间接包含了两次，VS 编译直接报错 C2011 "Point: struct 类型重定义"！点出问题行！',
    vsSymptom: 'error C2011: “Point”:“struct”类型重定义',
    code: `// === point.h ===
struct Point { int x, y; };

// === line.h ===
#include "point.h"
struct Line { Point a, b; };

// === main.cpp ===
#include "point.h"
#include "line.h"
int main() { Line l{}; return 0; }`,
    bugLines: [1, 2],
    options: [
      '第 1-2 行 point.h 缺少 #pragma once（或 #ifndef 防重包含宏），导致 main.cpp 展开了两次 struct Point 定义',
      '第 6 行 struct Line 里不能放 Point 成员',
      '第 10 行不能同时包含两个头文件',
      '第 11 行 Line l{} 不能用空花括号初始化'
    ],
    answer: 0,
    answerText: 'Bug 在 point.h 顶部：缺少 #pragma once 导致同一翻译单元重复定义结构体',
    fixDiff: {
      before: '// point.h\nstruct Point { int x, y; };',
      after: '// point.h\n#pragma once\nstruct Point { int x, y; };'
    },
    steps: [
      '<code>main.cpp</code> 先包含了 <code>point.h</code>，紧接着包含 <code>line.h</code> 时又间接包含了一次 <code>point.h</code>。',
      '由于缺少头文件保护，<code>struct Point</code> 在同一个 <code>.cpp</code> 里出现了两次，报 <code>C2011</code> 重定义。'
    ],
    pitfall: '每一个自己新建的 .h 文件，第一行雷打不动先写 #pragma once！'
  },
  {
    id: 'bug_23',
    cat: 'vs_bug',
    type: 'bug',
    diff: '提高',
    sub: '函数内忘记给所有路径写 return 语句',
    filename: 'missing_ret.cpp',
    prompt: 'VS 报错误 C4715 "不是所有的控件路径都返回值"，请点出漏掉返回逻辑的函数位置！',
    vsSymptom: 'warning/error C4715: “sign”: 不是所有的控件路径都返回值',
    code: `#include <iostream>
int sign(int x) {
    if (x > 0) return 1;
    else if (x < 0) return -1;
}
int main() {
    std::cout << sign(0);
    return 0;
}`,
    bugLines: [2, 4, 5],
    options: [
      '第 2-5 行：当 x == 0 时函数走完没有执行任何 return，属于未定义行为；应在末尾补上 return 0;',
      '第 3 行 if 后面不能直接跟 return',
      '第 7 行不能给 sign 传入 0',
      '第 2 行函数返回类型应该改成 void'
    ],
    answer: 0,
    answerText: 'Bug 在第 2-5 行：x == 0 分支没有返回值（C4715）',
    fixDiff: {
      before: 'if (x > 0) return 1;\nelse if (x < 0) return -1;\n}',
      after: 'if (x > 0) return 1;\nelse if (x < 0) return -1;\nreturn 0;\n}'
    },
    steps: [
      '非 <code>void</code> 函数如果执行到右括号还没有 <code>return</code>，在 C++ 中属于未定义行为（可能返回随机寄存器垃圾值甚至崩溃）。',
      '补上兜底的 <code>return 0;</code> 即可消除隐患。'
    ],
    pitfall: '写非 void 函数时，养成习惯把默认兜底的 return 写在函数最末尾。'
  },
  {
    id: 'bug_24',
    cat: 'vs_bug',
    type: 'bug',
    diff: '提高',
    sub: '构造函数形参与成员变量同名被遮蔽',
    filename: 'shadow_member.cpp',
    prompt: '创建 Person(20) 后打印出来的年龄竟然不是 20，而是垃圾值！点出被局部变量遮蔽的那一行！',
    vsSymptom: '输出随机垃圾值（如 -858993460），而非 20',
    code: `#include <iostream>
class Person {
public:
    int age;
    Person(int age) {
        age = age;
    }
};
int main() {
    Person p(20);
    std::cout << p.age;
    return 0;
}`,
    bugLines: [6],
    options: [
      '第 6 行形参 age 遮蔽了成员变量 age，age = age 只是自己给自己赋值，成员变量根本没赋值！应写 this->age = age; 或初始化列表 : age(age)',
      '第 4 行成员变量 age 不能放在 public 里',
      '第 10 行构造对象应该写成 Person p = (20);',
      '第 5 行构造函数不能带参数'
    ],
    answer: 0,
    answerText: 'Bug 在第 6 行：形参遮蔽成员变量，age = age 成了无效自赋值',
    fixDiff: {
      before: 'Person(int age) {\n    age = age;\n}',
      after: 'Person(int age) : age(age) {} // 或 this->age = age;'
    },
    steps: [
      '在函数体内，形参名 <code>age</code> 优先于成员变量名 <code>age</code>，所以 <code>age = age;</code> 改的是形参自己。',
      '成员变量 <code>p.age</code> 始终未初始化（VS Debug 下常打印 <code>-858993460</code>，即 <code>0xCCCCCCCC</code>）。'
    ],
    pitfall: '用初始化列表 Person(int age) : age(age) {} 既高效又不会踩同名遮蔽坑，或者成员变量统一加前缀 m_age！'
  },
  {
    id: 'bug_25',
    cat: 'vs_bug',
    type: 'bug',
    diff: '提高',
    sub: '用 memset 把 int 数组初始化成 1（按字节填充陷阱）',
    filename: 'memset_trap.cpp',
    prompt: '想用 memset 把数组全部初始化成 1，结果打出来竟然是 16843009！点出出错行！',
    vsSymptom: '输出 16843009（十六进制 0x01010101）而不是 1',
    code: `#include <iostream>
#include <cstring>
using namespace std;
int main() {
    int a[5];
    memset(a, 1, sizeof(a));
    cout << a[0];
    return 0;
}`,
    bugLines: [6],
    options: [
      '第 6 行 memset 是按【每个字节】填充 0x01，4 字节 int 变成了 0x01010101 (16843009)！应改用 std::fill(a, a + 5, 1) 或循环赋值',
      '第 6 行 sizeof(a) 应该写成 5',
      '第 2 行头文件 cstring 写错了',
      '第 5 行数组 a 不能用 memset'
    ],
    answer: 0,
    answerText: 'Bug 在第 6 行：memset 按字节填值，int 数组只能用来填 0 或 -1',
    fixDiff: {
      before: 'memset(a, 1, sizeof(a));',
      after: '#include <algorithm>\nfill(a, a + 5, 1); // 或使用 vector<int> a(5, 1);'
    },
    steps: [
      '<code>memset</code> 每次填充的是 <strong>1 个字节</strong>，把 4 字节 <code>int</code> 的每个字节都刷成 <code>0x01</code>，拼出来是 <code>0x01010101 = 16843009</code>。',
      '对 <code>int</code> 数组，<code>memset</code> 只安全用于填 <code>0</code>（0x00000000）、<code>-1</code>（0xFFFFFFFF）或 <code>0x3f</code>（极大值）。填任意初值请用 <code>std::fill</code> 或 <code>vector&lt;int&gt;(n, val)</code>。'
    ],
    pitfall: '刷算法题千万记住：memset 是“按字节刷漆”，不是“按元素赋值”！'
  }
];
