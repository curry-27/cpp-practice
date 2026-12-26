// C 进阶核心题库（指针与函数指针、数组与结构体、排序与多文件编译）
window.CPP_QUESTIONS_C_CORE = [
  // ==================== 1. 指针与函数指针 (pointer) ====================
  {
    id: 'ptr_01',
    cat: 'pointer',
    type: 'output',
    diff: '基础',
    sub: '*p++ 与 (*p)++ 优先级',
    filename: 'pointer_inc.c',
    prompt: '下面这段 C 代码运行后的输出结果是什么？',
    code: `#include <stdio.h>
int main() {
    int a[] = {10, 20, 30};
    int *p = a;
    int x = *p++;
    int y = (*p)++;
    printf("%d %d %d", x, y, *p);
    return 0;
}`,
    options: ['10 20 21', '11 20 21', '20 20 30', '10 21 21'],
    answer: 0,
    answerText: '10 20 21',
    hint: '后缀 ++ 优先级高于 *，但后缀 ++ 返回自增前的旧值；加了括号 (*p)++ 改的是元素值，指针不动。',
    trace: [
      { step: '初始', state: 'a = [10, 20, 30], p -> a[0](10)' },
      { step: 'int x = *p++', state: '先取旧 p 指向的值 x=10，再把 p 移到 a[1](20)' },
      { step: 'int y = (*p)++', state: '先取 *p(即 a[1]=20) 赋给 y=20，再把 a[1] 变成 21，p 仍指 a[1]' },
      { step: 'printf', state: 'x=10, y=20, *p=a[1]=21' }
    ],
    steps: [
      '<code>*p++</code> 等价于 <code>*(p++)</code>：先用旧指针 <code>p</code> 取到 <code>a[0]=10</code> 赋给 <code>x</code>，随后 <code>p</code> 后移指向 <code>a[1]</code>。',
      '<code>(*p)++</code> 先解引用得到 <code>a[1]</code>（当前是 <code>20</code>），把它赋给 <code>y</code>，然后再让 <code>a[1]</code> 自增为 <code>21</code>。',
      '整个过程中 <code>(*p)++</code> 没有移动指针，所以最后 <code>*p</code> 仍是 <code>a[1]</code>，输出 <code>10 20 21</code>。'
    ],
    pitfall: '*p++ 移指针不改值；(*p)++ 改值不移指针。写作业拿不准就加括号拆分两行写。'
  },
  {
    id: 'ptr_02',
    cat: 'pointer',
    type: 'output',
    diff: '基础',
    sub: '同数组指针相减与偏移',
    filename: 'ptr_diff.c',
    prompt: '下面这段代码运行后的输出是什么？',
    code: `#include <stdio.h>
int main() {
    int a[6] = {2, 4, 6, 8, 10, 12};
    int *p = &a[1];
    int *q = &a[5];
    printf("%td %d", q - p, *(q - 2));
    return 0;
}`,
    options: ['4 8', '16 8', '4 6', '16 10'],
    answer: 0,
    answerText: '4 8',
    hint: '指向同一数组的两个指针相减，得到的不是字节差，而是相差的元素个数。',
    trace: [
      { step: '指针位置', state: 'p 指向下标 1 (值4)，q 指向下标 5 (值12)' },
      { step: 'q - p', state: '5 - 1 = 4（自动除以 sizeof(int)）' },
      { step: '*(q - 2)', state: 'q - 2 指向下标 5 - 2 = 3，即 a[3] = 8' }
    ],
    steps: [
      '两个同类型指针相减，编译器会自动用地址差除以 <code>sizeof(int)</code>，得到元素间隔 <code>5 - 1 = 4</code>。',
      '<code>q - 2</code> 往回退 2 个 <code>int</code> 单位，指向 <code>a[3]</code>，解引用得到 <code>8</code>。'
    ],
    pitfall: '指针加减整数、指针相减都是以“元素个数”为单位，不是按 1 字节算！'
  },
  {
    id: 'ptr_03',
    cat: 'pointer',
    type: 'output',
    diff: '提高',
    sub: '二级指针修改一级指针指向',
    filename: 'double_ptr.c',
    prompt: '下面这段代码运行后输出什么？',
    code: `#include <stdio.h>
void redirect(int **pp, int *target) {
    *pp = target;
}
int main() {
    int a = 5, b = 99;
    int *p = &a;
    redirect(&p, &b);
    *p += 1;
    printf("%d %d", a, b);
    return 0;
}`,
    options: ['5 100', '6 99', '99 100', '5 99'],
    answer: 0,
    answerText: '5 100',
    hint: '想在函数里改“指针本身指哪儿”，必须传指针的地址（二级指针 int**）。',
    trace: [
      { step: '调用前', state: 'a=5, b=99, p -> a' },
      { step: 'redirect(&p, &b)', state: 'pp 指向 p，*pp = &b 把 main 里的 p 改指向 b' },
      { step: '*p += 1', state: '此时 *p 就是 b，b 变成 100，a 保持 5' }
    ],
    steps: [
      '<code>redirect</code> 接收 <code>&p</code>，因此 <code>*pp</code> 就是主函数中的指针变量 <code>p</code>。',
      '执行 <code>*pp = target</code> 后，<code>p</code> 从指向 <code>a</code> 改为指向 <code>b</code>。',
      '随后的 <code>*p += 1</code> 修改的是 <code>b</code>，最终输出 <code>5 100</code>。'
    ],
    pitfall: '如果形参只写 int *p 而在函数内写 p = target，改的只是形参副本，main 里的 p 完全不变。'
  },
  {
    id: 'ptr_04',
    cat: 'pointer',
    type: 'output',
    diff: '提高',
    sub: '函数指针数组与回调调用',
    filename: 'func_ptr.c',
    prompt: '阅读下面的函数指针数组代码，输出结果是？',
    code: `#include <stdio.h>
int add(int a, int b) { return a + b; }
int mul(int a, int b) { return a * b; }
int main() {
    int (*ops[2])(int, int) = { add, mul };
    int r = ops[1](ops[0](2, 3), 4);
    printf("%d", r);
    return 0;
}`,
    options: ['20', '14', '24', '9'],
    answer: 0,
    answerText: '20',
    hint: 'ops[0] 是 add，ops[1] 是 mul，先算内层参数再算外层调用。',
    trace: [
      { step: 'ops[0](2, 3)', state: '调用 add(2, 3) 返回 5' },
      { step: 'ops[1](5, 4)', state: '调用 mul(5, 4) 返回 20' }
    ],
    steps: [
      '<code>int (*ops[2])(int, int)</code> 是一个包含 2 个函数指针的数组：<code>ops[0]</code> 指向 <code>add</code>，<code>ops[1]</code> 指向 <code>mul</code>。',
      '先求实参 <code>ops[0](2, 3)</code> 得 <code>5</code>，再调用 <code>ops[1](5, 4)</code> 得 <code>20</code>。'
    ],
    pitfall: '函数指针数组常用来替代冗长的 switch-case，读声明时记住“从变量名 ops 向右看 [2]，再向左看 *”。'
  },
  {
    id: 'ptr_05',
    cat: 'pointer',
    type: 'output',
    diff: '基础',
    sub: 'const 修饰指针的两种区别',
    filename: 'const_ptr.c',
    prompt: '关于下面代码中标号 ①②③④ 的赋值语句，哪两句在 VS 中能合法通过编译？',
    code: `int a = 1, b = 2;
const int *p = &a;
int * const q = &a;

// ① *p = 10;
// ② p = &b;
// ③ *q = 20;
// ④ q = &b;`,
    options: ['② 和 ③ 合法', '① 和 ③ 合法', '② 和 ④ 合法', '① 和 ④ 合法'],
    answer: 0,
    answerText: '② 和 ③ 合法',
    hint: '看 const 在 * 的左边还是右边：左定值（指向的值不能改），右定向（指针本身不能改指向）。',
    steps: [
      '<code>const int *p</code>：<code>const</code> 在 <code>*</code> 左边，表示不能通过 <code>*p</code> 改值（① 非法），但可以把 <code>p</code> 改指向 <code>b</code>（② 合法）。',
      '<code>int * const q</code>：<code>const</code> 在 <code>*</code> 右边，表示指针 <code>q</code> 的指向锁死了（④ 非法），但可以通过 <code>*q</code> 修改 <code>a</code> 的值（③ 合法）。'
    ],
    pitfall: '口诀：“左定值，右定向”。函数只读传入数据时，参数一律写成 const T* 或 const T&。'
  },
  {
    id: 'ptr_06',
    cat: 'pointer',
    type: 'output',
    diff: '基础',
    sub: '字符数组 sizeof 与字符串 strlen',
    filename: 'str_len.c',
    prompt: '下面这段代码无论在 32 位还是 64 位下运行，输出都是什么？',
    code: `#include <stdio.h>
#include <string.h>
int main() {
    char s1[] = "Hello";
    const char *s2 = "Hello";
    printf("%zu %zu", sizeof(s1), strlen(s2));
    return 0;
}`,
    options: ['6 5', '5 5', '8 5', '6 6'],
    answer: 0,
    answerText: '6 5',
    hint: 'sizeof 算的是数组占用的全部字节（含末尾 \\0），strlen 只数到 \\0 之前的有效字符。',
    steps: [
      '<code>char s1[] = "Hello"</code> 会在内存中存 6 个字符：<code>\'H\',\'e\',\'l\',\'l\',\'o\',\'\\0\'</code>，因此 <code>sizeof(s1) == 6</code>。',
      '<code>strlen(s2)</code> 统计遇到 <code>\'\\0\'</code> 前的字符个数，等于 <code>5</code>。'
    ],
    pitfall: '如果题目问的是 sizeof(s2)，那算的就是指针本身大小（x64 下是 8，x86 下是 4），别和数组混淆。'
  },
  {
    id: 'ptr_07',
    cat: 'pointer',
    type: 'output',
    diff: '基础',
    sub: '数组作为函数形参发生指针退化',
    filename: 'array_decay.c',
    prompt: '在 Visual Studio 64 位（x64）环境下运行下面代码，输出什么？',
    code: `#include <stdio.h>
void inspect(int arr[10]) {
    printf("%zu", sizeof(arr));
}
int main() {
    int a[10] = {0};
    printf("%zu ", sizeof(a));
    inspect(a);
    return 0;
}`,
    options: ['40 8', '40 40', '10 8', '8 8'],
    answer: 0,
    answerText: '40 8',
    hint: '函数参数列表里的 int arr[10] 会被编译器直接当成 int *arr 处理！',
    steps: [
      '在 <code>main</code> 中，<code>a</code> 是完整的 10 个 <code>int</code> 数组，<code>sizeof(a) = 10 × 4 = 40</code> 字节。',
      '传给 <code>inspect</code> 时数组退化为首元素指针，即使形参写了 <code>[10]</code>，本质仍是 <code>int*</code>，在 x64 下 <code>sizeof(arr) == 8</code>。'
    ],
    pitfall: '永远不要在被调函数里用 sizeof(arr)/sizeof(arr[0]) 求传入数组的长度，必须额外传一个 int n！'
  },
  {
    id: 'ptr_08',
    cat: 'pointer',
    type: 'output',
    diff: '提高',
    sub: '数组指针 int (*p)[3] 与二维数组',
    filename: 'row_ptr.c',
    prompt: '下面代码中 p 是一个数组指针，最终输出结果是？',
    code: `#include <stdio.h>
int main() {
    int m[2][3] = { {1, 2, 3}, {4, 5, 6} };
    int (*p)[3] = m;
    printf("%d %d", *(*(p + 1) + 2), p[1][0]);
    return 0;
}`,
    options: ['6 4', '5 4', '4 2', '6 2'],
    answer: 0,
    answerText: '6 4',
    hint: 'p 指向的是一整行（3 个 int），所以 p + 1 直接跳过整整第一行，来到第 2 行开头。',
    trace: [
      { step: 'p + 1', state: '指向第 1 行 {4, 5, 6}' },
      { step: '*(p + 1) + 2', state: '第 1 行首地址后移 2 个 int -> 指向 6' },
      { step: 'p[1][0]', state: '等价于 m[1][0] = 4' }
    ],
    steps: [
      '<code>p</code> 的类型是 <code>int (*)[3]</code>，步长是 3 个 <code>int</code>（12 字节）。',
      '<code>p + 1</code> 指向第 1 行，<code>*(p + 1)</code> 退化为该行首元素指针 <code>&m[1][0]</code>，再 <code>+ 2</code> 得到 <code>&m[1][2]</code>，解引用为 <code>6</code>。',
      '<code>p[1][0]</code> 就是 <code>m[1][0]</code>，值为 <code>4</code>。'
    ],
    pitfall: '区分 int (*p)[3]（指向长度为 3 的数组的指针）和 int *p[3]（装了 3 个 int* 的数组）。'
  },
  {
    id: 'ptr_09',
    cat: 'pointer',
    type: 'output',
    diff: '提高',
    sub: 'qsort 回调函数与升降序方向',
    filename: 'qsort_cb.c',
    prompt: '利用标准库 qsort 排序后，输出结果是什么？',
    code: `#include <stdio.h>
#include <stdlib.h>
int cmp(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (y > x) - (y < x);
}
int main() {
    int a[] = {3, 1, 4, 2};
    qsort(a, 4, sizeof(int), cmp);
    printf("%d %d", a[0], a[3]);
    return 0;
}`,
    options: ['4 1', '1 4', '3 2', '2 3'],
    answer: 0,
    answerText: '4 1',
    hint: 'qsort 规定：返回正数时把第一个参数 a 排到 b 后面。看 y > x 时返回正还是负。',
    steps: [
      '当 <code>y > x</code>（即 <code>b > a</code>）时，<code>(y > x) - (y < x)</code> 返回 <code>+1</code>，告诉 <code>qsort</code> 把较小的 <code>a</code> 排到后面。',
      '因此这是<strong>降序排序</strong>，排完后数组为 <code>{4, 3, 2, 1}</code>。',
      '输出 <code>a[0] = 4</code> 和 <code>a[3] = 1</code>。'
    ],
    pitfall: 'qsort 比较函数别直接写 return x - y，遇到 INT_MIN 减正数会整数溢出；用 (x > y) - (x < y) 既安全又清晰。'
  },
  {
    id: 'ptr_10',
    cat: 'pointer',
    type: 'output',
    diff: '基础',
    sub: '字符指针偏移与下标修改',
    filename: 'char_ptr.c',
    prompt: '下面这段字符串指针代码输出什么？',
    code: `#include <stdio.h>
int main() {
    char str[] = "ABCDEF";
    char *p = str + 2;
    p[1] = 'X';
    printf("%s", p);
    return 0;
}`,
    options: ['CXEF', 'ABXDEF', 'XDEF', 'CDXF'],
    answer: 0,
    answerText: 'CXEF',
    hint: 'p 从 str[2] 即字符 \'C\' 开始，p[1] 相当于 *(p + 1)。',
    trace: [
      { step: 'p = str + 2', state: 'p 指向 str[2] (\'C\')，此时从 p 看是 "CDEF"' },
      { step: 'p[1] = \'X\'', state: '改的是 str[3] (\'D\' -> \'X\')，数组变成 "ABCXEF"' },
      { step: 'printf("%s", p)', state: '从 p 处往后打印到 \\0，得到 "CXEF"' }
    ],
    steps: [
      '<code>str</code> 是可修改的栈上字符数组，<code>p = str + 2</code> 指向 <code>\'C\'</code>。',
      '<code>p[1]</code> 等价于 <code>*(p + 1)</code>，即 <code>str[3]</code>，把 <code>\'D\'</code> 改成了 <code>\'X\'</code>。',
      '<code>printf("%s", p)</code> 从 <code>p</code> 开始输出直到 <code>\'\\0\'</code>，结果为 <code>CXEF</code>。'
    ],
    pitfall: '指针 p 也能直接用下标 p[i]，含义永远等价于 *(p + i)。'
  },

  // ==================== 2. 数组、结构体与内存对齐 (array_struct) ====================
  {
    id: 'arr_01',
    cat: 'array_struct',
    type: 'output',
    diff: '基础',
    sub: '结构体默认字节对齐计算',
    filename: 'struct_align1.c',
    prompt: '在 Visual Studio 默认对齐规则下（int 占 4 字节），sizeof(struct A) 输出多少？',
    code: `#include <stdio.h>
struct A {
    char c1;
    int x;
    char c2;
};
int main() {
    printf("%zu", sizeof(struct A));
    return 0;
}`,
    options: ['12', '6', '8', '16'],
    answer: 0,
    answerText: '12',
    hint: '先算每个成员的起始偏移（必须是自身大小的整数倍），最后总大小必须是最大成员对齐值的整数倍。',
    trace: [
      { step: 'char c1', state: '偏移 0（占 1 字节）' },
      { step: '填充 padding', state: '偏移 1~3（补 3 字节，让 int 对齐到 4 的倍数）' },
      { step: 'int x', state: '偏移 4~7（占 4 字节）' },
      { step: 'char c2 + 尾填充', state: 'c2 在偏移 8，尾补 9~11 让总大小成为 4 的倍数 -> 共 12 字节' }
    ],
    steps: [
      '<code>c1</code> 放偏移 <code>0</code>；<code>x</code> 需要 4 字节对齐，只能从偏移 <code>4</code> 开始（占 4~7）。',
      '<code>c2</code> 放偏移 <code>8</code>，此时已占 9 字节。',
      '结构体总大小必须是最大成员对齐值（<code>4</code>）的整数倍，向上补齐到 <code>12</code>。'
    ],
    pitfall: '算 sizeof(struct) 千万别漏掉最后一步“总大小向最大成员对齐值取整”！'
  },
  {
    id: 'arr_02',
    cat: 'array_struct',
    type: 'output',
    diff: '基础',
    sub: '结构体成员顺序对内存占用的影响',
    filename: 'struct_align2.c',
    prompt: '同样是两个 char 和一个 int，换个排列顺序后 sizeof(struct B) 是多少？',
    code: `#include <stdio.h>
struct B {
    char c1;
    char c2;
    int x;
};
int main() {
    printf("%zu", sizeof(struct B));
    return 0;
}`,
    options: ['8', '12', '6', '10'],
    answer: 0,
    answerText: '8',
    hint: 'c1 和 c2 挨在一起只需要 2 字节，补 2 字节就能让 int 对齐到偏移 4。',
    trace: [
      { step: 'char c1, c2', state: '偏移 0 和偏移 1（连续占 2 字节）' },
      { step: '填充 padding', state: '偏移 2~3（补 2 字节）' },
      { step: 'int x', state: '偏移 4~7 -> 总共 8 字节（已是 4 的倍数）' }
    ],
    steps: [
      '<code>c1</code> 占偏移 0，<code>c2</code> 占偏移 1，中间只需填充 2 字节。',
      '<code>x</code> 从偏移 4 放到 7，总大小 8 字节，正好是 4 的倍数。'
    ],
    pitfall: '写结构体时把类型大的放前面（或把小类型放一起），能白白省下不少内存。'
  },
  {
    id: 'arr_03',
    cat: 'array_struct',
    type: 'output',
    diff: '提高',
    sub: '含 double 的结构体 8 字节对齐',
    filename: 'struct_double.c',
    prompt: '在 64 位 VS 环境下（double 占 8 字节，int 占 4 字节），输出是多少？',
    code: `#include <stdio.h>
struct C {
    char c;
    double d;
    int i;
};
int main() {
    printf("%zu", sizeof(struct C));
    return 0;
}`,
    options: ['24', '20', '16', '13'],
    answer: 0,
    answerText: '24',
    hint: 'double 要求 8 字节对齐，且结构体总大小必须是 8 的整数倍。',
    trace: [
      { step: 'char c', state: '偏移 0，后面补 7 字节空洞（1~7）' },
      { step: 'double d', state: '偏移 8~15（占 8 字节）' },
      { step: 'int i', state: '偏移 16~19（占 4 字节），当前共 20 字节' },
      { step: '尾填充', state: '20 不是 8 的倍数，补 4 字节到 24' }
    ],
    steps: [
      '<code>c</code> 在偏移 0，为了给 <code>double d</code> 对齐到 8，跳过 1~7。',
      '<code>d</code> 占 8~15，<code>i</code> 占 16~19，共 20 字节。',
      '总大小需向最大对齐值 <code>8</code> 取整，最终为 <code>24</code> 字节。'
    ],
    pitfall: '20 是最常见的误选——一定记得检查 20 能不能整除最大成员对齐值 8！'
  },
  {
    id: 'arr_04',
    cat: 'array_struct',
    type: 'output',
    diff: '基础',
    sub: '结构体值传递与指针传递对比',
    filename: 'struct_param.c',
    prompt: '下面代码中分别调用了 f1 和 f2，最终输出是什么？',
    code: `#include <stdio.h>
struct Point { int x, y; };
void f1(struct Point p)  { p.x = 100; }
void f2(struct Point *p) { p->y = 200; }
int main() {
    struct Point pt = {1, 2};
    f1(pt);
    f2(&pt);
    printf("%d %d", pt.x, pt.y);
    return 0;
}`,
    options: ['1 200', '100 200', '100 2', '1 2'],
    answer: 0,
    answerText: '1 200',
    hint: '结构体和数组不同！结构体默认是“按值拷贝整份传入”，不会自动退化成指针。',
    steps: [
      '<code>f1(pt)</code> 把 <code>pt</code> 完整拷贝了一份给形参 <code>p</code>，修改 <code>p.x = 100</code> 不影响外部 <code>pt.x</code>。',
      '<code>f2(&pt)</code> 传入了地址，<code>p->y = 200</code> 直接改掉了 <code>pt.y</code>。',
      '因此输出 <code>1 200</code>。'
    ],
    pitfall: '结构体做函数参数尽量传指针（C）或 const 引用（C++），既省拷贝开销又明确能不能改原值。'
  },
  {
    id: 'arr_05',
    cat: 'array_struct',
    type: 'output',
    diff: '基础',
    sub: '结构体数组指针自增步长',
    filename: 'struct_arr_ptr.c',
    prompt: '运行下面结构体数组指针代码，输出什么？',
    code: `#include <stdio.h>
struct Stu { int id; int score; };
int main() {
    struct Stu list[3] = { {101, 80}, {102, 95}, {103, 70} };
    struct Stu *p = list;
    p++;
    printf("%d %d", p->id, (p + 1)->score);
    return 0;
}`,
    options: ['102 70', '101 95', '102 95', '103 70'],
    answer: 0,
    answerText: '102 70',
    hint: 'p++ 移动的是整个 struct Stu 的大小，直接指到下一个学生。',
    steps: [
      '初始 <code>p</code> 指向 <code>list[0]</code>，执行 <code>p++</code> 后指向 <code>list[1]</code>（<code>id=102, score=95</code>）。',
      '<code>p + 1</code> 指向 <code>list[2]</code>（<code>id=103, score=70</code>），因此输出 <code>102 70</code>。'
    ],
    pitfall: '访问结构体成员：变量用点（pt.x），指针用箭头（p->x），括号 (p + 1)->score 不能省。'
  },
  {
    id: 'arr_06',
    cat: 'array_struct',
    type: 'output',
    diff: '基础',
    sub: '二维数组按行连续存储',
    filename: 'matrix_mem.c',
    prompt: '二维数组在内存中是按行连续存放的，下面输出是什么？',
    code: `#include <stdio.h>
int main() {
    int a[2][3] = { {1, 2, 3}, {4, 5, 6} };
    int *p = &a[0][0];
    printf("%d %d", *(p + 1), *(p + 4));
    return 0;
}`,
    options: ['2 5', '4 5', '2 6', '3 5'],
    answer: 0,
    answerText: '2 5',
    hint: '把二维数组拉平成一排：{1, 2, 3, 4, 5, 6}，按偏移下标数。',
    steps: [
      'C/C++ 的二维数组按<strong>行主序</strong>连续排列：<code>[1, 2, 3, 4, 5, 6]</code>。',
      '<code>p + 1</code> 指向下标 1 的 <code>2</code>，<code>p + 4</code> 指向下标 4 的 <code>5</code>。'
    ],
    pitfall: '元素 a[i][j] 相对于首元素的偏移公式是 i * 列数 + j，和行数无关，所以二维数组传参必须写明列数。'
  },
  {
    id: 'arr_07',
    cat: 'array_struct',
    type: 'output',
    diff: '基础',
    sub: '局部数组部分初始化的补零规则',
    filename: 'arr_init.c',
    prompt: '下面代码中数组 a 只给了前两个初值，输出是什么？',
    code: `#include <stdio.h>
int main() {
    int a[5] = {3, 7};
    printf("%d %d %d", a[0], a[2], a[4]);
    return 0;
}`,
    options: ['3 0 0', '3 随机值 随机值', '3 7 7', '编译报错'],
    answer: 0,
    answerText: '3 0 0',
    hint: '只要写了初始化列表（哪怕只有一个元素），剩余没写的位置都会自动补 0。',
    steps: [
      '<code>int a[5] = {3, 7};</code> 属于聚合部分初始化，标准保证未显式指定的元素全部初始化为 <code>0</code>。',
      '所以 <code>a</code> 的内容为 <code>{3, 7, 0, 0, 0}</code>，输出 <code>3 0 0</code>。'
    ],
    pitfall: '如果写成 int a[5];（完全不写 = {...}），局部数组里才是未初始化的脏数据（VS 调试模式常见 0xCCCCCCCC）。'
  },
  {
    id: 'arr_08',
    cat: 'array_struct',
    type: 'output',
    diff: '基础',
    sub: '含中间 \\0 的字符数组长度区别',
    filename: 'mid_null.c',
    prompt: '下面字符串中间藏了一个 \\0，输出结果是什么？',
    code: `#include <stdio.h>
#include <string.h>
int main() {
    char s[] = "AB\\0CD";
    printf("%zu %zu", sizeof(s), strlen(s));
    return 0;
}`,
    options: ['6 2', '5 2', '6 4', '3 2'],
    answer: 0,
    answerText: '6 2',
    hint: 'strlen 见到第一个 \\0 就立刻停下，sizeof 则统计整个数组的全部元素。',
    steps: [
      '数组 <code>s</code> 实际存了 6 个字符：<code>\'A\', \'B\', \'\\0\', \'C\', \'D\', \'\\0\'</code>，故 <code>sizeof(s) == 6</code>。',
      '<code>strlen(s)</code> 扫描到索引 2 的 <code>\'\\0\'</code> 就停止计数，返回 <code>2</code>。'
    ],
    pitfall: '用字符数组手动拼字符串时，漏写结尾的 \'\\0\' 会让 strlen / printf 一直越界往后读到乱码甚至崩溃。'
  },
  {
    id: 'arr_09',
    cat: 'array_struct',
    type: 'output',
    diff: '基础',
    sub: '嵌套结构体中 -> 与 . 的混合访问',
    filename: 'nested_struct.c',
    prompt: '下面嵌套结构体代码运行后输出什么？',
    code: `#include <stdio.h>
struct Date { int y, m; };
struct Event { struct Date d; int tag; };
int main() {
    struct Event e = { {2026, 12}, 7 };
    struct Event *pe = &e;
    pe->d.m = 1;
    printf("%d-%d-%d", e.d.y, e.d.m, pe->tag);
    return 0;
}`,
    options: ['2026-1-7', '2026-12-7', '编译报错：应写 pe->d->m', '2026-1-1'],
    answer: 0,
    answerText: '2026-1-7',
    hint: 'pe 是指针所以用 -> 拿到成员 d，但成员 d 本身是结构体变量（不是指针），所以接着用点号 .m。',
    steps: [
      '<code>pe</code> 是 <code>struct Event*</code>，用 <code>pe->d</code> 取出结构体变量 <code>e.d</code>。',
      '因为 <code>d</code> 不是指针，访问其成员 <code>m</code> 必须用点号 <code>.m</code>，将月份改为 <code>1</code>。',
      '最终打印 <code>2026-1-7</code>。'
    ],
    pitfall: '判断用 . 还是 -> 非常简单：看左边表达式的类型是不是指针，是指针用 ->，不是指针用 .。'
  },
  {
    id: 'arr_10',
    cat: 'array_struct',
    type: 'output',
    diff: '提高',
    sub: '共用体 union 大小与对齐计算',
    filename: 'union_size.c',
    prompt: '在 64 位 VS 默认对齐下，下面 union Data 占多少字节？',
    code: `#include <stdio.h>
union Data {
    int i;
    double d;
    char c[10];
};
int main() {
    printf("%zu", sizeof(union Data));
    return 0;
}`,
    options: ['16', '10', '8', '24'],
    answer: 0,
    answerText: '16',
    hint: 'union 所有成员共享同一块内存，总大小必须 >= 最大成员（10），且是最大对齐值（double 为 8）的整数倍。',
    steps: [
      '<code>union</code> 内部三个成员占用空间分别为 4、8、10 字节，所以至少需要 <code>10</code> 字节。',
      '最大基本对齐要求来自 <code>double</code>（8 字节），大于等于 10 的最小 8 的倍数是 <code>16</code>。'
    ],
    pitfall: '数组成员 char c[10] 的对齐要求仍是 char 的 1 字节，但大小是 10 字节，别把数组长度当成对齐值。'
  },

  // ==================== 3. 排序边界与多文件编译 (sort_multifile) ====================
  {
    id: 'sm_01',
    cat: 'sort_multifile',
    type: 'output',
    diff: '基础',
    sub: '冒泡排序第一趟推演',
    filename: 'bubble_pass1.c',
    prompt: '下面冒泡排序只跑完外层第一趟（i = 0）就立刻打印，输出序列是什么？',
    code: `#include <stdio.h>
int main() {
    int a[] = {5, 1, 4, 2, 8};
    int n = 5;
    for (int j = 0; j < n - 1; j++) {
        if (a[j] > a[j + 1]) {
            int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
        }
    }
    for (int i = 0; i < n; i++) printf("%d ", a[i]);
    return 0;
}`,
    options: ['1 4 2 5 8 ', '1 2 4 5 8 ', '1 5 4 2 8 ', '4 1 2 5 8 '],
    answer: 0,
    answerText: '1 4 2 5 8 ',
    hint: '从左到右相邻两两比较，大的往右冒，一步步跟踪 5 的移动。',
    trace: [
      { step: 'j=0 (5 vs 1)', state: '交换 -> [1, 5, 4, 2, 8]' },
      { step: 'j=1 (5 vs 4)', state: '交换 -> [1, 4, 5, 2, 8]' },
      { step: 'j=2 (5 vs 2)', state: '交换 -> [1, 4, 2, 5, 8]' },
      { step: 'j=3 (5 vs 8)', state: '不换 -> [1, 4, 2, 5, 8]' }
    ],
    steps: [
      '<code>j=0</code>：5 和 1 交换得 <code>1 5 4 2 8</code>；<code>j=1</code>：5 和 4 交换得 <code>1 4 5 2 8</code>。',
      '<code>j=2</code>：5 和 2 交换得 <code>1 4 2 5 8</code>；<code>j=3</code>：5 < 8 不交换。',
      '第一趟结束后最大值 <code>8</code> 归位，输出 <code>1 4 2 5 8 </code>。'
    ],
    pitfall: '写冒泡内层循环条件一定要写 j < n - 1 - i，写成 j < n 会在访问 a[j + 1] 时越界！'
  },
  {
    id: 'sm_02',
    cat: 'sort_multifile',
    type: 'output',
    diff: '基础',
    sub: '选择排序第一趟推演',
    filename: 'select_pass1.c',
    prompt: '对数组 {7, 3, 9, 2, 5} 做升序选择排序，执行完第一趟（找到最小值与下标 0 交换）后序列是？',
    code: `#include <stdio.h>
int main() {
    int a[] = {7, 3, 9, 2, 5};
    int minIdx = 0;
    for (int j = 1; j < 5; j++) {
        if (a[j] < a[minIdx]) minIdx = j;
    }
    int t = a[0]; a[0] = a[minIdx]; a[minIdx] = t;
    for (int i = 0; i < 5; i++) printf("%d ", a[i]);
    return 0;
}`,
    options: ['2 3 9 7 5 ', '2 7 3 9 5 ', '3 7 9 2 5 ', '2 3 5 7 9 '],
    answer: 0,
    answerText: '2 3 9 7 5 ',
    hint: '选择排序每趟只做一次交换：把找到的最小值直接和起始位置互换，其余元素顺序不动。',
    steps: [
      '扫描下标 1~4，最小元素是 <code>a[3] = 2</code>，因此 <code>minIdx = 3</code>。',
      '将 <code>a[0]</code>（7）与 <code>a[3]</code>（2）交换，数组变为 <code>2 3 9 7 5</code>。'
    ],
    pitfall: '注意和冒泡排序区分：选择排序不是相邻挪动，而是直接跨越交换，因此选择排序是不稳定排序。'
  },
  {
    id: 'sm_03',
    cat: 'sort_multifile',
    type: 'output',
    diff: '基础',
    sub: '插入排序内层挪移边界',
    filename: 'insert_sort.c',
    prompt: '下面直接插入排序执行完 i = 1 和 i = 2 两趟后，数组变成什么？',
    code: `#include <stdio.h>
int main() {
    int a[] = {6, 4, 2, 8};
    for (int i = 1; i <= 2; i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
    for (int k = 0; k < 4; k++) printf("%d ", a[k]);
    return 0;
}`,
    options: ['2 4 6 8 ', '4 6 2 8 ', '2 6 4 8 ', '4 2 6 8 '],
    answer: 0,
    answerText: '2 4 6 8 ',
    hint: 'i=1 把 4 插到 6 前面，i=2 把 2 插到 [4, 6] 最前面。',
    trace: [
      { step: 'i=1, key=4', state: '6 后移 -> [4, 6, 2, 8]' },
      { step: 'i=2, key=2', state: '6、4 依次后移，j 减到 -1，a[0]=2 -> [2, 4, 6, 8]' }
    ],
    steps: [
      '第一趟 <code>i=1</code>：把 <code>4</code> 插入有序区 <code>[6]</code>，得到 <code>[4, 6, 2, 8]</code>。',
      '第二趟 <code>i=2</code>：把 <code>2</code> 插入有序区 <code>[4, 6]</code>，6 和 4 依次后移，最终 <code>j=-1</code>，放入 <code>a[j+1]=a[0]</code>，得到 <code>2 4 6 8 </code>。'
    ],
    pitfall: 'while (j >= 0 && a[j] > key) 中 j >= 0 必须写在 && 左边！反过来写会先越界读 a[-1]。'
  },
  {
    id: 'sm_04',
    cat: 'sort_multifile',
    type: 'output',
    diff: '基础',
    sub: '二分查找闭区间循环次数',
    filename: 'bsearch_cnt.c',
    prompt: '在有序数组中用二分查找目标值 23，循环体一共执行了几次？',
    code: `#include <stdio.h>
int main() {
    int a[] = {2, 5, 8, 12, 16, 23, 38};
    int l = 0, r = 6, cnt = 0, target = 23;
    while (l <= r) {
        cnt++;
        int mid = l + (r - l) / 2;
        if (a[mid] == target) break;
        else if (a[mid] < target) l = mid + 1;
        else r = mid - 1;
    }
    printf("%d", cnt);
    return 0;
}`,
    options: ['2', '3', '4', '1'],
    answer: 0,
    answerText: '2',
    hint: '手动写下每轮的 l、r、mid 和 a[mid]。',
    trace: [
      { step: '第 1 轮', state: 'l=0, r=6 -> mid=3, a[3]=12 < 23 -> l 变为 4' },
      { step: '第 2 轮', state: 'l=4, r=6 -> mid=5, a[5]=23 == 23 -> break！' }
    ],
    steps: [
      '第 1 轮：<code>mid = 0 + (6 - 0)/2 = 3</code>，<code>a[3] = 12 < 23</code>，缩小到右半区 <code>l = 4</code>。',
      '第 2 轮：<code>mid = 4 + (6 - 4)/2 = 5</code>，<code>a[5] = 23</code> 命中跳出，<code>cnt = 2</code>。'
    ],
    pitfall: '算中点推荐写 l + (r - l) / 2 而不是 (l + r) / 2，防止 l 和 r 很大时相加溢出 int。'
  },
  {
    id: 'sm_05',
    cat: 'sort_multifile',
    type: 'output',
    diff: '基础',
    sub: '函数内 static 局部变量的持久性',
    filename: 'static_local.c',
    prompt: '两次调用 counter() 后，程序输出什么？',
    code: `#include <stdio.h>
int counter() {
    static int x = 10;
    x += 5;
    return x;
}
int main() {
    int a = counter();
    int b = counter();
    printf("%d %d", a, b);
    return 0;
}`,
    options: ['15 20', '15 15', '10 15', '10 10'],
    answer: 0,
    answerText: '15 20',
    hint: 'static 局部变量存放在静态存储区，只在程序第一次执行到它时初始化一次。',
    steps: [
      '第一次调用 <code>counter()</code>：<code>x</code> 初始化为 10，加 5 变成 <code>15</code> 并返回。',
      '第二次调用 <code>counter()</code>：跳过初始化，沿用上次的 <code>15</code>，加 5 变成 <code>20</code> 并返回。'
    ],
    pitfall: '不要写成 printf("%d %d", counter(), counter())！函数参数的求值顺序在 C/C++ 中未规定，VS 和 GCC 可能打出相反顺序。'
  },
  {
    id: 'sm_06',
    cat: 'sort_multifile',
    type: 'output',
    diff: '基础',
    sub: '多文件编译 extern 共享全局变量',
    filename: 'a.cpp + main.cpp',
    prompt: 'VS 工程里有两个源文件 a.cpp 和 main.cpp，编译链接并运行后的结果是？',
    code: `// === a.cpp ===
int g_score = 90;
void bonus() { g_score += 5; }

// === main.cpp ===
#include <stdio.h>
extern int g_score;
void bonus();
int main() {
    bonus();
    printf("%d", g_score);
    return 0;
}`,
    options: ['正常链接运行，输出 95', '链接报错 LNK2005：g_score 重定义', '编译报错：main.cpp 找不到 g_score', '正常运行，输出 90'],
    answer: 0,
    answerText: '正常链接运行，输出 95',
    hint: 'extern int g_score; 只是“声明”不分配空间，真正的定义只存在于 a.cpp 里。',
    steps: [
      '<code>a.cpp</code> 定义了全局变量 <code>g_score</code> 和函数 <code>bonus()</code>。',
      '<code>main.cpp</code> 用 <code>extern int g_score;</code> 声明了外部变量（注意没有写 <code>= 初值</code>），链接器会自动把它们连到同一块内存。',
      '调用 <code>bonus()</code> 后 <code>g_score</code> 变为 <code>95</code>。'
    ],
    pitfall: '跨文件共享变量标准写法：在 .h 中写 extern int g_score;，在唯一一个 .cpp 中写 int g_score = 90;。'
  },
  {
    id: 'sm_07',
    cat: 'sort_multifile',
    type: 'output',
    diff: '提高',
    sub: '多文件中 static 限制文件作用域',
    filename: 'helper.cpp + main.cpp',
    prompt: '如果把 helper.cpp 中的函数加上 static，VS 构建整个工程时会发生什么？',
    code: `// === helper.cpp ===
static int secret() { return 42; }

// === main.cpp ===
#include <stdio.h>
extern int secret();
int main() {
    printf("%d", secret());
    return 0;
}`,
    options: ['链接报错 LNK2019：无法解析的外部符号 secret', '正常运行，输出 42', '编译报错：不能用 extern 声明函数', '正常运行，输出 0'],
    answer: 0,
    answerText: '链接报错 LNK2019：无法解析的外部符号 secret',
    hint: '修饰全局变量或全局函数时，static 的作用是“藏起来，只允许当前 .cpp 文件内部使用”。',
    steps: [
      '全局函数前的 <code>static</code> 将其改为<strong>内部链接（internal linkage）</strong>，其他 <code>.cpp</code> 文件看不到它的符号。',
      '<code>main.cpp</code> 编译阶段相信了 <code>extern int secret();</code> 声明，但到链接阶段找不到目标符号，触发 <code>LNK2019</code>。'
    ],
    pitfall: '在多个文件里写辅助函数怕重名冲突时，就给本文件私有的辅助函数加上 static（C++ 也可放匿名 namespace）。'
  },
  {
    id: 'sm_08',
    cat: 'sort_multifile',
    type: 'output',
    diff: '提高',
    sub: '#pragma once 的真实防护范围',
    filename: 'util.h + a.cpp + b.cpp',
    prompt: 'util.h 顶部已经写了 #pragma once，但里面直接写了普通函数定义 int add(...)，当 a.cpp 和 b.cpp 都 #include "util.h" 时会怎样？',
    code: `// === util.h ===
#pragma once
int add(int a, int b) { return a + b; }

// === a.cpp ===
#include "util.h"
// === b.cpp ===
#include "util.h"
int main() { return add(1, 2); }`,
    options: ['链接报错 LNK2005：add 已在 a.obj 中定义', '因为有 #pragma once，可以正常编译运行', '只在编译阶段报语法错', '运行结果随机'],
    answer: 0,
    answerText: '链接报错 LNK2005：add 已在 a.obj 中定义',
    hint: '#pragma once 只能防止“同一个 .cpp 文件”重复包含两次，管不了“两个不同 .cpp 各自编出一份 add”。',
    steps: [
      '<code>a.cpp</code> 和 <code>b.cpp</code> 是两个独立的编译单元，预处理时各自展开了一次 <code>util.h</code>，于是 <code>a.obj</code> 和 <code>b.obj</code> 里各有一份 <code>add</code> 的函数体。',
      '链接器把两个 <code>.obj</code> 合并时发现两份同名非 <code>inline</code> 函数，直接报 <code>LNK2005</code> 重定义错误。',
      '改法：把函数体移到 <code>util.cpp</code>，头文件只留声明 <code>int add(int a, int b);</code>（或者给短函数加上 <code>inline</code>）。'
    ],
    pitfall: '大一写多文件最经典的误解：以为加了 #pragma once 就能把函数体全塞进 .h 文件里！'
  },
  {
    id: 'sm_09',
    cat: 'sort_multifile',
    type: 'output',
    diff: '基础',
    sub: '带参宏展开缺少括号陷阱',
    filename: 'macro_trap.c',
    prompt: '下面代码中用宏计算 SQ(2 + 3)，输出结果竟然不是 25，实际是多少？',
    code: `#include <stdio.h>
#define SQ(x) x * x
int main() {
    printf("%d", SQ(2 + 3));
    return 0;
}`,
    options: ['11', '25', '10', '13'],
    answer: 0,
    answerText: '11',
    hint: '宏只是预处理阶段的“纯文本傻瓜替换”，不会先算 2 + 3！',
    trace: [
      { step: '宏文本替换', state: 'SQ(2 + 3) 直接展开成 2 + 3 * 2 + 3' },
      { step: '按优先级求值', state: '先算 3 * 2 = 6，再算 2 + 6 + 3 = 11' }
    ],
    steps: [
      '预处理器把 <code>SQ(2 + 3)</code> 原封不动替换成 <code>2 + 3 * 2 + 3</code>。',
      '按乘除优先于加减计算：<code>2 + 6 + 3 = 11</code>。',
      '写宏必须给参数和整体都加括号 <code>#define SQ(x) ((x) * (x))</code>，或者在 C++ 里直接改用 <code>inline</code> 函数。'
    ],
    pitfall: 'C++ 里尽量用 const / constexpr 和 inline 函数替代 #define，少踩宏替换的坑。'
  },
  {
    id: 'sm_10',
    cat: 'sort_multifile',
    type: 'output',
    diff: '基础',
    sub: '头文件中可以安全放置的内容',
    filename: 'header_rules.h',
    prompt: '在多文件 C++ 工程中，以下哪一项【不应该】直接放进被多个 .cpp 包含的 .h 头文件里？',
    code: `// 以下 4 行若放在被 a.cpp 和 b.cpp 同时包含的 config.h 中：
// A: struct Student { int id; };
// B: extern int g_total;
// C: inline int max2(int a, int b) { return a > b ? a : b; }
// D: int g_total = 0;`,
    options: [
      'A：结构体类型定义 struct Student',
      'B：extern 外部变量声明',
      'C：inline 内联函数定义',
      'D：非 const 全局变量定义 int g_total = 0;'
    ],
    answer: 3,
    noShuffle: true,
    answerText: 'D：非 const 全局变量定义 int g_total = 0;',
    hint: '头文件中应放“类型定义、声明、inline 函数”，不能放会生成多个外部符号实体的普通变量/函数定义。',
    steps: [
      '<code>struct</code> 定义、<code>extern</code> 声明和 <code>inline</code> 函数都允许在多个翻译单元中出现。',
      '而 <code>int g_total = 0;</code> 会在每个包含它的 <code>.cpp</code> 里各分配一个全局符号，链接时立刻报 <code>LNK2005</code>。'
    ],
    pitfall: '牢记多文件铁律：.h 写“有什么（声明/类定义）”，.cpp 写“怎么做（函数体/全局变量实体）”。'
  }
];
