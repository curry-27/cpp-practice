// C 语言专区补齐题库（50 道：C 基础与流程 25 题 + C 文件读写与动态内存 20 题 + C 专项 VS 找 Bug 5 题）
window.CPP_QUESTIONS_C_LANG_FULL = [
  // ==================== C 基础语法、类型与流程 (c_basic, 25 题) ====================
  {
    id: 'cb_01', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: '前置 ++ 与后置 ++ 在表达式中的求值', filename: 'c_inc.c',
    prompt: '下面 C 代码运行后，a、b、c 三个数分别输出多少？',
    code: `#include <stdio.h>
int main() {
    int a = 5;
    int b = a++;
    int c = ++a;
    printf("%d %d %d", a, b, c);
    return 0;
}`,
    options: ['7 5 7', '7 6 7', '6 5 6', '6 6 7'],
    answer: 0, answerText: '7 5 7',
    hint: 'b = a++ 先拿旧值 5 给 b 再让 a 变 6；c = ++a 先让 a 变 7 再给 c。',
    steps: [
      '<code>b = a++</code>：<code>b</code> 得到旧值 <code>5</code>，随后 <code>a</code> 变成 <code>6</code>。',
      '<code>c = ++a</code>：<code>a</code> 先自增到 <code>7</code>，再把 <code>7</code> 赋给 <code>c</code>，最终输出 <code>7 5 7</code>。'
    ],
    pitfall: '绝对不要在同一条语句里对同一个变量多次修改（如 a++ + ++a），那是 C/C++ 未定义行为！'
  },
  {
    id: 'cb_02', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: '整型提升与混合运算类型转换', filename: 'c_promo.c',
    prompt: '下面代码混合了整数和浮点数计算，输出是什么？',
    code: `#include <stdio.h>
int main() {
    int a = 5, b = 2;
    double x = a / b + 1.5;
    double y = (double)a / b + 1.5;
    printf("%.1f %.1f", x, y);
    return 0;
}`,
    options: ['3.5 4.0', '4.0 4.0', '3.0 4.0', '3.5 3.5'],
    answer: 0, answerText: '3.5 4.0',
    hint: '先算除法再算加法：a / b 是整除得 2；(double)a / b 是浮点除得 2.5。',
    steps: [
      '<code>a / b</code> 两边都是 <code>int</code>，整除得 <code>2</code>，加 <code>1.5</code> 得 <code>3.5</code>。',
      '<code>(double)a / b</code> 得 <code>2.5</code>，加 <code>1.5</code> 得 <code>4.0</code>。'
    ],
    pitfall: '强转只作用于紧挨着它的 a，所以 (double)(a / b) 依然是 2.0，必须写 (double)a / b！'
  },
  {
    id: 'cb_03', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: 'printf 宽度与补零格式控制 %04d / %.2f', filename: 'c_fmt.c',
    prompt: '下面格式化输出语句的结果是？',
    code: `#include <stdio.h>
int main() {
    int n = 7;
    double d = 3.146;
    printf("%04d %.2f", n, d);
    return 0;
}`,
    options: ['0007 3.15', '0007 3.14', '7000 3.15', '   7 3.15'],
    answer: 0, answerText: '0007 3.15',
    hint: '%04d 表示不足 4 位在左侧补 0；%.2f 会保留 2 位小数并四舍五入。',
    steps: [
      '<code>%04d</code> 把 <code>7</code> 补齐到 4 位得 <code>0007</code>。',
      '<code>%.2f</code> 对 <code>3.146</code> 保留两位小数四舍五入得 <code>3.15</code>。'
    ],
    pitfall: 'PTA 经常考日期/编号格式化输出（如 2026-01-05），用 %02d 一行搞定！'
  },
  {
    id: 'cb_04', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: 'char 字符与整数互算', filename: 'c_char_math.c',
    prompt: '下面字符运算后输出什么？',
    code: `#include <stdio.h>
int main() {
    char c = 'A';
    printf("%c %d", c + 3, '9' - '0');
    return 0;
}`,
    options: ['D 9', 'C 9', 'D 57', 'E 9'],
    answer: 0, answerText: 'D 9',
    hint: '\'A\' 往后数 3 位是 \'D\'；\'9\' - \'0\' 是数字 9。',
    steps: [
      '<code>\'A\' + 3</code> 对应 <code>\'D\'</code>；<code>\'9\' - \'0\' = 9</code>。'
    ],
    pitfall: '字符本质上是 1 字节小整数，用 %c 打出来是字符，用 %d 打出来是 ASCII 码值。'
  },
  {
    id: 'cb_05', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: '悬空 else 就近配对原则', filename: 'c_dangling_else.c',
    prompt: '故意把缩进写得很具迷惑性！实际 else 跟哪一个 if 配对？输出什么？',
    code: `#include <stdio.h>
int main() {
    int a = 0, b = 1;
    if (a == 1)
        if (b == 1)
            printf("X");
    else
        printf("Y");
    printf("Z");
    return 0;
}`,
    options: ['Z', 'YZ', 'XZ', 'XYZ'],
    answer: 0, answerText: 'Z',
    hint: 'C 语言不看缩进！else 永远和离它最近的、还没配对的那个内层 if 配对！',
    steps: [
      '<code>else</code> 实际属于内层的 <code>if (b == 1)</code>，整个内层 <code>if-else</code> 都在外层 <code>if (a == 1)</code> 里面。',
      '因为 <code>a == 0</code>，外层 <code>if</code> 直接跳过，只执行最后的 <code>printf("Z")</code>。'
    ],
    pitfall: '就算 if 下面只有一行代码也养成加花括号 {} 的习惯，永远不会踩悬空 else 的坑！'
  },
  {
    id: 'cb_06', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: '嵌套 for 循环执行总次数', filename: 'c_nested_for.c',
    prompt: '下面二重循环跑完后，cnt 的值是多少？',
    code: `#include <stdio.h>
int main() {
    int cnt = 0;
    for (int i = 1; i <= 4; i++) {
        for (int j = i; j <= 4; j++) {
            cnt++;
        }
    }
    printf("%d", cnt);
    return 0;
}`,
    options: ['10', '16', '6', '12'],
    answer: 0, answerText: '10',
    hint: '内层 j 从 i 跑到 4：当 i=1,2,3,4 时分别执行 4、3、2、1 次。',
    steps: [
      '总次数为 <code>4 + 3 + 2 + 1 = 10</code>。'
    ],
    pitfall: '这种上三角二重循环总次数是 n(n+1)/2，时间复杂度仍是 O(n²)。'
  },
  {
    id: 'cb_07', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: 'break 只跳出最内层循环', filename: 'c_break_inner.c',
    prompt: '内层循环遇到 break 后，外层循环还会继续吗？输出是多少？',
    code: `#include <stdio.h>
int main() {
    int sum = 0;
    for (int i = 1; i <= 3; i++) {
        for (int j = 1; j <= 5; j++) {
            if (j == 3) break;
            sum += i;
        }
    }
    printf("%d", sum);
    return 0;
}`,
    options: ['12', '2', '30', '6'],
    answer: 0, answerText: '12',
    hint: 'break 只打断内层 j 循环（每轮只跑 j=1 和 j=2 共 2 次），外层 i 照样跑 1、2、3！',
    steps: [
      '<code>i=1</code> 加两次 1 得 2；<code>i=2</code> 加两次 2 得 4；<code>i=3</code> 加两次 3 得 6。',
      '总和 <code>2 + 4 + 6 = 12</code>。'
    ],
    pitfall: '想直接跳出多层嵌套循环，最干净的方法是把循环封装成一个函数，满足条件直接 return！'
  },
  {
    id: 'cb_08', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: 'switch 多个 case 共用同一分支', filename: 'c_switch_share.c',
    prompt: '利用 case 穿透合并相同逻辑，下面输出什么？',
    code: `#include <stdio.h>
int main() {
    int m = 4, days = 0;
    switch (m) {
        case 4:
        case 6:
        case 9:
        case 11: days = 30; break;
        case 2:  days = 28; break;
        default: days = 31; break;
    }
    printf("%d", days);
    return 0;
}`,
    options: ['30', '28', '31', '0'],
    answer: 0, answerText: '30',
    hint: 'm=4 进入 case 4 后穿透到 case 11 执行 days = 30，随后遇到 break 跳出。',
    steps: [
      '空 <code>case</code> 合并是 <code>switch</code> 穿透最合理正当的用法，4/6/9/11 月统一赋 <code>30</code>。'
    ],
    pitfall: '只有“刻意合并多个空 case”时才省略 break，写了业务语句的 case 一定要加 break。'
  },
  {
    id: 'cb_09', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: '整数拆位与数字反转', filename: 'c_rev_num.c',
    prompt: '经典 while (n > 0) 拆位反转数字，输入 1205 后输出什么？',
    code: `#include <stdio.h>
int main() {
    int n = 1205, rev = 0;
    while (n > 0) {
        rev = rev * 10 + n % 10;
        n /= 10;
    }
    printf("%d", rev);
    return 0;
}`,
    options: ['5021', '521', '1205', '5012'],
    answer: 0, answerText: '5021',
    hint: '按末位依次弹出 5 -> 0 -> 2 -> 1，拼出 5021。',
    steps: [
      '四轮变化：<code>rev = 5 -> 50 -> 502 -> 5021</code>。'
    ],
    pitfall: '如果原数末尾有 0（如 1200），数值反转结果是 21，不会保留前导零。'
  },
  {
    id: 'cb_10', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: '按位左移 << 与右移 >> 计算', filename: 'c_shift.c',
    prompt: '对正整数做左移和右移运算，输出结果是？',
    code: `#include <stdio.h>
int main() {
    int a = 3, b = 20;
    printf("%d %d", a << 3, b >> 2);
    return 0;
}`,
    options: ['24 5', '9 10', '24 10', '12 5'],
    answer: 0, answerText: '24 5',
    hint: '正整数左移 k 位相当于乘 2^k，右移 k 位相当于整除 2^k。',
    steps: [
      '<code>3 << 3 = 3 * 8 = 24</code>；<code>20 >> 2 = 20 / 4 = 5</code>。'
    ],
    pitfall: '移位运算符 << >> 的优先级比加减 + - 还低！写 (a << 1) + 1 务必加括号！'
  },
  {
    id: 'cb_11', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: '按位与 & 统计二进制中 1 的个数（Brian Kernighan 算法）', filename: 'c_popcnt.c',
    prompt: '经典技巧 n &= (n - 1) 每次消掉最低位的 1，对 13 跑完后 cnt 是多少？',
    code: `#include <stdio.h>
int main() {
    int n = 13, cnt = 0;
    while (n) {
        n &= (n - 1);
        cnt++;
    }
    printf("%d", cnt);
    return 0;
}`,
    options: ['3', '4', '2', '13'],
    answer: 0, answerText: '3',
    hint: '13 的二进制是 1101（8 + 4 + 1），里面有几个 1 就循环几次！',
    steps: [
      '<code>13 = (1101)₂</code>，含 3 个 <code>1</code>：<code>1101 -> 1100 -> 1000 -> 0000</code>，输出 <code>3</code>。'
    ],
    pitfall: '衍生技巧：判断正整数 n 是不是 2 的整数次幂，一行代码 (n > 0) && ((n & (n - 1)) == 0)！'
  },
  {
    id: 'cb_12', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: '逻辑非 ! 把任意非零值变成 0、把 0 变成 1', filename: 'c_not.c',
    prompt: '下面连续取逻辑非 !! 的结果是什么？',
    code: `#include <stdio.h>
int main() {
    int a = -5, b = 0;
    printf("%d %d %d", !a, !!a, !b);
    return 0;
}`,
    options: ['0 1 1', '5 1 1', '1 0 1', '0 -5 1'],
    answer: 0, answerText: '0 1 1',
    hint: 'C 语言里只要不是 0（哪怕是负数 -5！）全算真，!(-5) 为 0，再取 ! 得 1。',
    steps: [
      '<code>-5</code> 为非零即真，<code>!a == 0</code>，<code>!!a == 1</code>；<code>b == 0</code> 为假，<code>!b == 1</code>。'
    ],
    pitfall: '区分逻辑非 !（把真假转成 0/1）和按位取反 ~（把每一个二进制位 0 变 1、1 变 0，~0 等于 -1）。'
  },
  {
    id: 'cb_13', lang: 'c', cat: 'c_basic', type: 'output', diff: '提高',
    sub: '有符号与无符号比较时的隐式转换陷阱', filename: 'c_sign_cmp.c',
    prompt: '下面比较 -1 < 1U（无符号 1），结果竟然反直觉！输出什么？',
    code: `#include <stdio.h>
int main() {
    int a = -1;
    unsigned int b = 1;
    printf("%d", a < b);
    return 0;
}`,
    options: ['0', '1', '-1', '编译报错'],
    answer: 0, answerText: '0',
    hint: 'int 和 unsigned int 混在一起比较时，int 会被隐式提升成 unsigned int！-1 变成 4294967295！',
    steps: [
      '<code>a = -1</code> 被转成无符号数 <code>0xFFFFFFFF</code>（约 42.9 亿），远大于 <code>1</code>。',
      '因此 <code>a < b</code> 为假，输出 <code>0</code>。'
    ],
    pitfall: '在 VS 里遇到警告 C4018（有符号/无符号不匹配），一定要重视，特别是拿 int 和 strlen()/vector.size() 比较时！'
  },
  {
    id: 'cb_14', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: 'sizeof 是编译期运算符，括号里的表达式不会执行！', filename: 'c_sizeof_noeval.c',
    prompt: '仔细看 sizeof(a++)！执行完后 a 的值变了吗？输出什么？',
    code: `#include <stdio.h>
int main() {
    int a = 10;
    size_t sz = sizeof(a++);
    printf("%zu %d", sz, a);
    return 0;
}`,
    options: ['4 10', '4 11', '8 10', '8 11'],
    answer: 0, answerText: '4 10',
    hint: 'sizeof 在编译阶段只看表达式的类型（int 占 4 字节），根本不会真正执行里面的 a++！',
    steps: [
      '<code>sizeof(a++)</code> 在编译期直接被替换成常量 <code>4</code>，<code>a++</code> 从未运行，所以 <code>a</code> 仍是 <code>10</code>。'
    ],
    pitfall: '这是 C 语言期末笔试的经典送分/拉分题：sizeof 括号里的自增、赋值和函数调用统统不执行！'
  },
  {
    id: 'cb_15', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: '函数值传递不影响调用方实参', filename: 'c_byval.c',
    prompt: '函数里修改了形参 x，主函数的 n 会变吗？输出什么？',
    code: `#include <stdio.h>
void addTen(int x) { x += 10; }
int main() {
    int n = 5;
    addTen(n);
    printf("%d", n);
    return 0;
}`,
    options: ['5', '15', '10', '0'],
    answer: 0, answerText: '5',
    hint: 'C 语言所有函数参数默认都是按值拷贝传入。',
    steps: [
      '<code>addTen(n)</code> 只修改了局部变量 <code>x</code>，<code>n</code> 保持 <code>5</code>。'
    ],
    pitfall: 'C 语言里想让函数修改外部普通变量，必须传指针 addTen(&n) 并在函数内写 *x += 10。'
  },
  {
    id: 'cb_16', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: '复合赋值运算符右边自带括号优先级', filename: 'c_comp_assign.c',
    prompt: '注意 a *= 2 + 3 等价于 a = a * (2 + 3)，不是 a * 2 + 3！输出多少？',
    code: `#include <stdio.h>
int main() {
    int a = 4;
    a *= 2 + 3;
    printf("%d", a);
    return 0;
}`,
    options: ['20', '11', '14', '9'],
    answer: 0, answerText: '20',
    hint: '复合赋值先算完等号右边的整个表达式 2 + 3 = 5，再乘进 a！',
    steps: [
      '<code>a *= 2 + 3</code> 等价于 <code>a = a * (2 + 3) = 4 * 5 = 20</code>。'
    ],
    pitfall: '所有复合赋值（+=、-=、*=、/=）都是先把右边整个式子算完再运算。'
  },
  {
    id: 'cb_17', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: 'ctype.h 字符分类与转换函数', filename: 'c_ctype.c',
    prompt: '下面代码统计字符串中有几个数字字符，并把字母转大写，输出什么？',
    code: `#include <stdio.h>
#include <ctype.h>
int main() {
    const char *s = "a1b23";
    int digits = 0;
    for (int i = 0; s[i]; i++) {
        if (isdigit((unsigned char)s[i])) digits++;
    }
    printf("%d %c", digits, toupper('m'));
    return 0;
}`,
    options: ['3 M', '2 M', '3 m', '5 M'],
    answer: 0, answerText: '3 M',
    hint: '数字字符有 1、2、3 共 3 个，toupper(\'m\') 转成大写 \'M\'。',
    steps: [
      '<code>isdigit</code> 命中 <code>1, 2, 3</code> 共 3 次；<code>toupper(\'m\')</code> 返回 <code>\'M\'</code>。'
    ],
    pitfall: '在 Visual Studio Debug 下调用 isdigit/isalpha 时，如果 char 可能是中文（负值），一定要先强转 (unsigned char) 防止触发断言崩溃！'
  },
  {
    id: 'cb_18', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: '素数判断循环只需跑到 i * i <= n', filename: 'c_prime.c',
    prompt: '下面素数判定函数对 29 和 27 分别返回什么？',
    code: `#include <stdio.h>
int isPrime(int n) {
    if (n < 2) return 0;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) return 0;
    }
    return 1;
}
int main() {
    printf("%d %d", isPrime(29), isPrime(27));
    return 0;
}`,
    options: ['1 0', '1 1', '0 0', '0 1'],
    answer: 0, answerText: '1 0',
    hint: '29 是素数返回 1；27 = 3 × 9 不是素数返回 0。',
    steps: [
      '试除到 <code>√n</code> 即可，<code>29</code> 无因子返回 <code>1</code>，<code>27</code> 在 <code>i=3</code> 整除返回 <code>0</code>。'
    ],
    pitfall: '记住特判 n < 2 返回 0（1 和 0 都不是素数！），以及大数时写 i <= n / i 防 i * i 溢出 int。'
  },
  {
    id: 'cb_19', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: '快速幂二进制分解思路', filename: 'c_fastpow.c',
    prompt: '下面快速幂计算 2 的 10 次方，运行输出是多少？',
    code: `#include <stdio.h>
int main() {
    int base = 2, exp = 10, res = 1;
    while (exp > 0) {
        if (exp & 1) res *= base;
        base *= base;
        exp >>= 1;
    }
    printf("%d", res);
    return 0;
}`,
    options: ['1024', '512', '20', '256'],
    answer: 0, answerText: '1024',
    hint: '10 = (1010)₂ = 8 + 2，所以 res 乘了 2² 和 2⁸ 得到 2¹⁰ = 1024。',
    steps: [
      '<code>exp=10(偶): base=4</code> -> <code>exp=5(奇): res=4, base=16</code> -> <code>exp=2(偶): base=256</code> -> <code>exp=1(奇): res=1024</code>。'
    ],
    pitfall: '快速幂能在 O(log n) 时间内算出大次幂，刷算法题和 PTA 模幂题必背模板！'
  },
  {
    id: 'cb_20', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: '八进制、十进制、十六进制格式化输出 %o / %x', filename: 'c_radix_out.c',
    prompt: '把十进制 26 分别以八进制和十六进制（大写）打印，结果是？',
    code: `#include <stdio.h>
int main() {
    int n = 26;
    printf("%o %X", n, n);
    return 0;
}`,
    options: ['32 1A', '32 1a', '26 1A', '30 1A'],
    answer: 0, answerText: '32 1A',
    hint: '26 = 3×8 + 2（八进制 32）= 1×16 + 10（十六进制大写 1A）。',
    steps: [
      '<code>%o</code> 输出八进制 <code>32</code>；<code>%X</code>（大写 X）输出大写十六进制 <code>1A</code>。'
    ],
    pitfall: '小写的 %x 打印 1a，大写的 %X 打印 1A，做题看清题目要求大小写。'
  },
  {
    id: 'cb_21', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: '代码块内部局部变量生命周期与遮蔽', filename: 'c_block_scope.c',
    prompt: '内层花括号里定义了同名变量 x，出花括号后打印什么？',
    code: `#include <stdio.h>
int main() {
    int x = 10;
    {
        int x = 99;
        x += 1;
    }
    printf("%d", x);
    return 0;
}`,
    options: ['10', '100', '99', '编译报错'],
    answer: 0, answerText: '10',
    hint: '内层 int x = 99 是全新的局部变量，离开花括号立刻销毁，外层 x 毫发无损。',
    steps: [
      '内层 <code>x</code> 只在内层 <code>{}</code> 内可见，修改的是内层变量；外层 <code>x</code> 依然是 <code>10</code>。'
    ],
    pitfall: '不要在循环或 if 内部不小心再写一次 int sum = 0;，把外面的累加变量遮蔽掉导致结果永远是 0！'
  },
  {
    id: 'cb_22', lang: 'c', cat: 'c_basic', type: 'output', diff: '提高',
    sub: '浮点类型转整型直接向零截断（不四舍五入！）', filename: 'c_trunc.c',
    prompt: '把 3.9 和 -3.9 强制转换成 int 后，输出结果是？',
    code: `#include <stdio.h>
int main() {
    printf("%d %d", (int)3.9, (int)-3.9);
    return 0;
}`,
    options: ['3 -3', '4 -4', '3 -4', '4 -3'],
    answer: 0, answerText: '3 -3',
    hint: '强转 int 直接砍掉小数部分（向零截断），绝对不会四舍五入！',
    steps: [
      '<code>(int)3.9 = 3</code>，<code>(int)-3.9 = -3</code>。',
      '需要四舍五入请用 <code>&lt;math.h&gt;</code> 中的 <code>round()</code>，或正数写 <code>(int)(x + 0.5)</code>。'
    ],
    pitfall: 'floor(-3.1) 是向下取整 -4，而 (int)-3.1 是向零截断 -3，负数时两者不一样！'
  },
  {
    id: 'cb_23', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: 'scanf 返回值表示成功读入的变量个数', filename: 'c_scanf_ret.c',
    prompt: '在 PTA 多组输入题中常见的 while (scanf("%d %d", &a, &b) == 2)，它的含义是？',
    code: `int a, b;
while (scanf("%d %d", &a, &b) == 2) {
    printf("%d\\n", a + b);
}`,
    options: ['只有成功读入 2 个整数时才继续循环，读到文件尾 EOF 或非法字符立刻停止', '要求输入的两个数必须都等于 2', '循环固定只执行 2 次', '每次读入前把 a 和 b 重置为 2'],
    answer: 0, answerText: '成功读入 2 个整数才继续循环，到 EOF 停止',
    hint: 'scanf 返回成功匹配并赋值的输入项个数；到输入末尾时返回 EOF (-1)。',
    steps: [
      '当输入合法的两个整数时 <code>scanf</code> 返回 <code>2</code>；到达输入末尾返回 <code>EOF</code>（-1）跳出循环。'
    ],
    pitfall: '比 while (scanf(...) != EOF) 更稳妥的是写 == 2，防止输入夹杂非法字符时死循环！'
  },
  {
    id: 'cb_24', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: '字符串转数字 atoi 与 sscanf 格式化解析', filename: 'c_sscanf.c',
    prompt: '用 sscanf 从字符串中按格式拆出年月日，输出什么？',
    code: `#include <stdio.h>
int main() {
    const char *s = "2026-12-26";
    int y = 0, m = 0, d = 0;
    sscanf(s, "%d-%d-%d", &y, &m, &d);
    printf("%d/%d", m, d);
    return 0;
}`,
    options: ['12/26', '2026/12', '0/0', '编译报错'],
    answer: 0, answerText: '12/26',
    hint: 'sscanf 和 scanf 用法完全一样，只是从字符串 s 里读而不是从键盘读！',
    steps: [
      '<code>sscanf</code> 按 <code>"%d-%d-%d"</code> 自动匹配横杠分隔的三个整数：<code>y=2026, m=12, d=26</code>。'
    ],
    pitfall: '遇到日期、时间、IP 地址解析题，用 sscanf 一行就能拆完，比手写循环解析快十倍！'
  },
  {
    id: 'cb_25', lang: 'c', cat: 'c_basic', type: 'output', diff: '基础',
    sub: 'sprintf 把格式化结果写进字符数组', filename: 'c_sprintf.c',
    prompt: '用 snprintf 把多个数据拼成字符串，输出什么？',
    code: `#include <stdio.h>
int main() {
    char buf[32];
    snprintf(buf, sizeof(buf), "ID=%03d", 9);
    printf("%s", buf);
    return 0;
}`,
    options: ['ID=009', 'ID=9', 'ID=900', '009'],
    answer: 0, answerText: 'ID=009',
    hint: 'snprintf 把原本要打到屏幕上的内容安全地写进 buf，且限制了最大写入长度防溢出。',
    steps: [
      '<code>%03d</code> 把 9 格式化为 <code>009</code>，拼成 <code>"ID=009"</code> 存入 <code>buf</code>。'
    ],
    pitfall: '在 Visual Studio 里优先用 snprintf 而不是老式 sprintf，既不报安全警告又能彻底防缓冲区溢出！'
  },

  // ==================== C 文件读写 I/O 与动态内存 (c_file_mem, 20 题) ====================
  {
    id: 'cfm_01', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '基础',
    sub: 'fopen 打开模式 "w" 与 "a" 的区别', filename: 'c_fopen_mode.c',
    prompt: '文件 data.txt 里原本有一行 "Old"，现在用 fopen("data.txt", "w") 打开并写入 "New"，关闭后文件内容变成什么？',
    code: `FILE *fp = fopen("data.txt", "w");
if (fp) {
    fputs("New", fp);
    fclose(fp);
}`,
    options: ['原有内容被清空，只剩 "New"（想保留原内容追加要用 "a"）', '变成 "OldNew"', 'fopen 返回 NULL 报错，因为文件已存在', '变成 "NewOld"'],
    answer: 0, answerText: '"w" 会清空原文件内容重写；追加必须用 "a"',
    hint: 'w = write（不存在就新建，存在就立刻清空重写）；a = append（在文件末尾接着写）。',
    steps: [
      '<code>"w"</code> 模式打开已存在文件时会直接把长度截断为 0（清空）；<code>"a"</code> 才会保留原内容并在末尾追加。'
    ],
    pitfall: '用 "w" 打开重要数据文件前一定三思，别把辛苦攒的数据一键清空了！'
  },
  {
    id: 'cfm_02', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '基础',
    sub: 'fopen 打开不存在文件时 "r" 与 "w" 的返回值', filename: 'c_fopen_r.c',
    prompt: '如果磁盘上根本不存在 ghost.txt，调用 fopen("ghost.txt", "r") 会返回什么？',
    code: `FILE *fp = fopen("ghost.txt", "r");`,
    options: ['返回 NULL（必须先判空再读写，否则立刻崩溃）', '自动新建一个空的 ghost.txt 并返回有效指针', '直接让程序编译失败', '返回 0 但仍可直接调用 fgets'],
    answer: 0, answerText: '"r" 模式打开不存在的文件返回 NULL',
    hint: '"r" 只读模式不会帮你创建文件，找不到就返回空指针 NULL。',
    steps: [
      '调用 <code>fopen</code> 后第一件事雷打不动写 <code>if (!fp) { perror("open"); return 1; }</code>。'
    ],
    pitfall: 'Visual Studio 调试运行时的当前工作目录默认是项目文件夹（.vcxproj 所在目录），放测试 txt 文件别放错地方导致 fopen 返回 NULL！'
  },
  {
    id: 'cfm_03', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '基础',
    sub: 'fgets 会把行尾换行符 \\n 一并读进来', filename: 'c_fgets_nl.c',
    prompt: '文件第一行内容是 "abc\\n"，用 fgets(buf, 10, fp) 读入后，strlen(buf) 是多少？',
    code: `// 文件内容为 "abc\\n"
char buf[10];
fgets(buf, sizeof(buf), fp);`,
    options: ['4（包含末尾的 \'\\n\'，buf 里是 "abc\\n\\0"）', '3（自动去掉了换行符）', '5（把 \'\\0\' 也算进 strlen）', '10'],
    answer: 0, answerText: '4（fgets 会保留行尾换行符 \\n）',
    hint: 'fgets 最多读 n-1 个字符，遇到 \\n 会连同 \\n 一起放进 buf 并补 \\0！',
    steps: [
      '<code>buf</code> 里的内容是 <code>\'a\', \'b\', \'c\', \'\\n\', \'\\0\'</code>，因此 <code>strlen(buf) == 4</code>。',
      '去掉末尾换行的经典一行代码：<code>buf[strcspn(buf, "\\r\\n")] = \'\\0\';</code>。'
    ],
    pitfall: '直接拿 fgets 读出来的字符串去 strcmp(buf, "abc") 会失败，因为多了尾巴上的 \\n！'
  },
  {
    id: 'cfm_04', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '提高',
    sub: 'while (!feof(fp)) 经典多读一次最后一行陷阱', filename: 'c_feof_trap.c',
    prompt: '为什么 C 语言教科书和工程规范都强烈反对写 while (!feof(fp)) 来循环读文件？',
    code: `// 反面教材：
while (!feof(fp)) {
    fscanf(fp, "%d", &x);
    printf("%d ", x);
}`,
    options: ['feof 只有在【已经读失败越过文件尾之后】才变真，会导致最后一个数被重复打印两次', 'feof 每次调用都会自动关闭文件', 'feof 不能用于文本文件', 'feof 会跳过文件第一行'],
    answer: 0, answerText: 'feof 滞后生效，导致最后一条数据被重复处理一次',
    hint: '刚读完最后一个数时 EOF 标志还没置位！下一轮循环又进去读失败，x 保持旧值又被打了一遍！',
    steps: [
      '正确写法是直接拿读函数的返回值当循环条件：<code>while (fscanf(fp, "%d", &x) == 1)</code> 或 <code>while (fgets(buf, sizeof(buf), fp) != NULL)</code>。'
    ],
    pitfall: '牢记铁律：永远用读操作本身的返回值做循环条件，不要用 while (!feof(fp))！'
  },
  {
    id: 'cfm_05', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '基础',
    sub: '文本模式 "r" 与二进制模式 "rb" 区别（Windows 专属细节）', filename: 'c_bin_mode.c',
    prompt: '在 Windows（Visual Studio）下读写图片或结构体原始字节，为什么要写 "rb" / "wb" 而不是 "r" / "w"？',
    code: `FILE *fp = fopen("data.bin", "wb");
fwrite(&stu, sizeof(stu), 1, fp);`,
    options: ['文本模式在 Windows 下会自动把 \\n 和 \\r\\n 互相转换、把 0x1A 当文件结束符，会破坏二进制数据', '二进制模式不支持 fread/fwrite', '文本模式读写速度比二进制快十倍', '两者在 Windows 下完全没有任何区别'],
    answer: 0, answerText: 'Windows 文本模式会转换 \\n <-> \\r\\n 并截断 0x1A，必须用 "rb"/"wb"',
    hint: '如果结构体里的某个 int 碰巧含字节 0x0A（换行）或 0x1A（Ctrl+Z），文本模式会偷偷篡改或提前终止读取！',
    steps: [
      '用 <code>fread</code> / <code>fwrite</code> 读写结构体、数组、图片、音频时，模式字符串一律带 <code>b</code>（<code>"rb"</code> / <code>"wb"</code>）。'
    ],
    pitfall: '在 Linux 下 "r" 和 "rb" 没区别，但在 Windows Visual Studio 下忘了写 b 经常导致二进制文件莫名少读一半！'
  },
  {
    id: 'cfm_06', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '基础',
    sub: 'fread 返回值表示实际读到的【元素块数】', filename: 'c_fread_ret.c',
    prompt: '调用 fread(arr, sizeof(int), 5, fp) 时文件里只剩 3 个 int，返回值是多少？',
    code: `int arr[5];
size_t n = fread(arr, sizeof(int), 5, fp);`,
    options: ['3（成功读到的元素个数，不是字节数 12）', '12（读到的字节数）', '5', '0'],
    answer: 0, answerText: '3（返回成功读到的块数 count）',
    hint: 'fread(ptr, size, count, fp) 的返回值单位是第三个参数 count（每块 size 字节），不是总字节数！',
    steps: [
      '每块 4 字节，文件只够 3 个完整的 <code>int</code>，所以 <code>fread</code> 返回 <code>3</code>。'
    ],
    pitfall: '如果把两个参数写反成 fread(arr, 5, sizeof(int), fp)，读满时虽然一样，但文件不足时返回值就对不上元素个数了。'
  },
  {
    id: 'cfm_07', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '基础',
    sub: 'fseek + ftell 快速获取文件总字节大小', filename: 'c_fseek_size.c',
    prompt: '下面两行组合操作用来干什么？',
    code: `fseek(fp, 0, SEEK_END);
long fileSize = ftell(fp);
rewind(fp);`,
    options: ['把读写指针移到文件尾测出文件总字节大小，再把指针重置回文件开头', '清空整个文件内容', '把文件扩大到 0 字节', '只读取文件最后一个字符'],
    answer: 0, answerText: '测量文件总字节数，再用 rewind(fp) 回到文件开头准备读取',
    hint: 'SEEK_END 跳到末尾，ftell 报出当前距开头的偏移字节数，rewind 回到位置 0。',
    steps: [
      '<code>fseek(fp, 0, SEEK_END)</code> 移至末尾，<code>ftell(fp)</code> 得到总字节数，<code>rewind(fp)</code> 复位文件指针以便后续读取。'
    ],
    pitfall: '测完文件大小千万别忘了 rewind(fp) 或 fseek(fp, 0, SEEK_SET)，否则接下来 fread 会直接读 0 字节！'
  },
  {
    id: 'cfm_08', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '基础',
    sub: 'malloc 申请字节数别忘乘 sizeof(类型)', filename: 'c_malloc_sz.c',
    prompt: '动态申请 5 个 int 空间并赋值求和，下面代码输出什么？',
    code: `#include <stdio.h>
#include <stdlib.h>
int main() {
    int *p = (int *)malloc(5 * sizeof(int));
    if (!p) return 1;
    int sum = 0;
    for (int i = 0; i < 5; i++) { p[i] = i + 1; sum += p[i]; }
    printf("%d", sum);
    free(p);
    return 0;
}`,
    options: ['15', '10', '5', '20'],
    answer: 0, answerText: '15',
    hint: '存入 1, 2, 3, 4, 5，累加得 15，最后正确 free(p)。',
    steps: [
      '<code>malloc(5 * sizeof(int))</code> 分配 20 字节，存入 <code>1..5</code> 求和得 <code>15</code>，最后 <code>free(p)</code> 无泄漏。'
    ],
    pitfall: '初学者极易写成 malloc(5) 只申了 5 字节（刚够 1 个多 int），后面写 p[2..4] 全越界写爆堆！'
  },
  {
    id: 'cfm_09', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '提高',
    sub: 'realloc 扩容保留原数据且可能搬家到新地址', filename: 'c_realloc.c',
    prompt: '使用 realloc 把 2 个 int 的动态数组扩容到 4 个 int，输出什么？',
    code: `#include <stdio.h>
#include <stdlib.h>
int main() {
    int *p = (int *)malloc(2 * sizeof(int));
    p[0] = 10; p[1] = 20;
    int *tmp = (int *)realloc(p, 4 * sizeof(int));
    if (tmp) p = tmp;
    p[2] = 30; p[3] = 40;
    printf("%d %d", p[0], p[3]);
    free(p);
    return 0;
}`,
    options: ['10 40', '0 40', '编译报错', '20 30'],
    answer: 0, answerText: '10 40',
    hint: 'realloc 会把原有的 10 和 20 自动拷贝保留到扩容后的内存块里！',
    steps: [
      '用临时指针 <code>tmp</code> 接收 <code>realloc</code> 返回值是教科书级规范：万一扩容失败返回 <code>NULL</code>，原来的 <code>p</code> 不会丢，仍能安全释放。',
      '原数据 <code>p[0]=10</code> 完整保留，输出 <code>10 40</code>。'
    ],
    pitfall: '不要直接写 p = realloc(p, ...)！一旦扩容失败返回 NULL 会把旧地址覆盖掉，造成原内存永久泄漏！'
  },
  {
    id: 'cfm_10', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '基础',
    sub: 'memcpy 按字节拷贝任意类型数组', filename: 'c_memcpy.c',
    prompt: '用 memcpy 把数组 a 的前 3 个 int 拷到 b，输出什么？',
    code: `#include <stdio.h>
#include <string.h>
int main() {
    int a[4] = {10, 20, 30, 40};
    int b[4] = {0};
    memcpy(b, a, 3 * sizeof(int));
    printf("%d %d", b[2], b[3]);
    return 0;
}`,
    options: ['30 0', '30 40', '0 0', '20 0'],
    answer: 0, answerText: '30 0',
    hint: '拷贝了 3 个 int（a[0..2]），b[3] 维持原来的 0。',
    steps: [
      '<code>b</code> 变成 <code>{10, 20, 30, 0}</code>，因此输出 <code>30 0</code>。'
    ],
    pitfall: '如果源区间和目标区间内存有重叠（例如数组内部整体挪动），必须用 memmove 而不是 memcpy！'
  },
  {
    id: 'cfm_11', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '提高',
    sub: 'memmove 安全处理内存重叠拷贝', filename: 'c_memmove.c',
    prompt: '在同一个数组内部用 memmove 把前 3 个元素往右平移 1 格，输出什么？',
    code: `#include <stdio.h>
#include <string.h>
int main() {
    int a[4] = {1, 2, 3, 4};
    memmove(a + 1, a, 3 * sizeof(int));
    printf("%d %d %d %d", a[0], a[1], a[2], a[3]);
    return 0;
}`,
    options: ['1 1 2 3', '1 1 1 1', '2 3 4 4', '4 1 2 3'],
    answer: 0, answerText: '1 1 2 3',
    hint: 'memmove 自动从后往前拷，把 {1, 2, 3} 完好放到 a[1..3]，a[0] 仍为 1。',
    steps: [
      '<code>a[1..3]</code> 得到原 <code>a[0..2] = {1, 2, 3}</code>，<code>a[0]</code> 未改动仍为 <code>1</code>，输出 <code>1 1 2 3</code>。'
    ],
    pitfall: '记住分工：互不重叠用 memcpy，同一数组内挪动用 memmove。'
  },
  {
    id: 'cfm_12', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '基础',
    sub: '内存分区：栈、堆、全局静态区、常量区', filename: 'c_mem_zones.c',
    prompt: '下面四个变量分别位于哪个内存区？说法完全正确的是？',
    code: `int g = 1;                  // ①
int main() {
    int a = 2;              // ②
    int *p = malloc(4);     // ③ p 指向的空间
    const char *s = "abc";  // ④ "abc" 本身
    free(p);
}`,
    options: ['① 全局静态区，② 栈区，③ 堆区，④ 只读常量区', '① 堆区，② 栈区，③ 全局区，④ 栈区', '①② 都在栈区，③④ 都在堆区', '① 全局区，② 堆区，③ 栈区，④ 常量区'],
    answer: 0, answerText: '① 全局静态区，② 栈区，③ 堆区，④ 只读常量区',
    hint: '局部变量在栈上，malloc/new 在堆上，全局/static 在静态区，字符串字面量在只读常量区。',
    steps: [
      '记住这四大分区是学透 C/C++ 指针、悬空指针、内存泄漏和 408 操作系统的基础！'
    ],
    pitfall: '注意指针变量 p 本身在栈区，但 p 指向的 malloc 出来的 4 字节在堆区！'
  },
  {
    id: 'cfm_13', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '基础',
    sub: '动态二维数组（指针数组）逐行分配与逆序释放', filename: 'c_dyn_2d.c',
    prompt: '用 int** 动态创建 2×3 矩阵后，正确的释放顺序是什么？',
    code: `int **m = (int **)malloc(2 * sizeof(int *));
for (int i = 0; i < 2; i++) m[i] = (int *)malloc(3 * sizeof(int));`,
    options: ['先循环 free(m[i]) 释放每一行，最后再 free(m)', '直接写一行 free(m) 就能全部释放', '先 free(m)，再循环 free(m[i])', '不需要释放，函数结束自动回收'],
    answer: 0, answerText: '先逐行 free(m[i])，最后 free(m)',
    hint: '如果先 free(m)，你就再也找不到 m[0] 和 m[1] 的地址了，而且会读已释放内存崩溃！',
    steps: [
      '谁最后申请的就先释放谁：先 <code>for (int i = 0; i < 2; i++) free(m[i]);</code>，再 <code>free(m);</code>。'
    ],
    pitfall: '在 C++ 中直接写 vector<vector<int>> m(2, vector<int>(3));，完全免去手动分配释放！'
  },
  {
    id: 'cfm_14', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '基础',
    sub: 'fclose 不仅关闭句柄还会刷新写缓冲区', filename: 'c_fclose.c',
    prompt: '写完文件忘记调用 fclose(fp)，最容易出现什么怪现象？',
    code: `FILE *fp = fopen("log.txt", "w");
fprintf(fp, "important data");
// 忘了 fclose(fp) 且程序随后异常中止`,
    options: ['数据还留在内存缓冲区里没刷到硬盘，导致 log.txt 是空的或不完整，且泄漏文件句柄', '文件会自动加密', '硬盘立刻损坏', '没有任何影响，fprintf 每次都立刻直写硬盘'],
    answer: 0, answerText: '缓冲区数据未落盘导致文件为空或不完整，且造成文件句柄泄漏',
    hint: 'C 标准库文件 I/O 默认带缓冲（攒够一批再写硬盘），fclose 或 fflush 才会把缓冲刷进磁盘！',
    steps: [
      '打开文件后第一时间把配对的 <code>fclose(fp);</code> 写好，中间再填读写逻辑。'
    ],
    pitfall: '写日志排查崩溃时，记得在关键打印后调 fflush(fp) 强制落盘，否则程序崩了日志还是空的！'
  },
  {
    id: 'cfm_15', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '基础',
    sub: 'free(NULL) 是标准保证绝对安全的操作', filename: 'c_free_null.c',
    prompt: '下面代码中对空指针 p 调用 free(p)，运行结果是？',
    code: `#include <stdio.h>
#include <stdlib.h>
int main() {
    int *p = NULL;
    free(p);
    printf("SAFE");
    return 0;
}`,
    options: ['正常运行，输出 SAFE（标准规定 free(NULL) 什么也不做）', '立刻崩溃 0xC0000005', '编译报错', '死循环'],
    answer: 0, answerText: 'SAFE',
    hint: 'C 标准明确规定 free(NULL) 无操作且绝对安全，这也是释放完立刻写 p = NULL 的原因！',
    steps: [
      '<code>free(NULL)</code> 是合法无操作，输出 <code>SAFE</code>。'
    ],
    pitfall: '释放后立刻把指针置 NULL：free(p); p = NULL;，万一后面不小心多调了一次 free(p) 也不会二次释放崩溃！'
  },
  {
    id: 'cfm_16', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '基础',
    sub: '三个标准流 stdin / stdout / stderr', filename: 'c_std_streams.c',
    prompt: '在 C 语言中，fprintf(stdout, "hi") 和 printf("hi") 的关系是？',
    code: `#include <stdio.h>
int main() {
    fprintf(stdout, "A");
    fputs("B", stdout);
    return 0;
}`,
    options: ['完全等价，都输出到标准输出，程序打印 AB', 'fprintf 只能写磁盘文件不能写屏幕', 'fputs 会在 B 后面自动加换行', '编译报错'],
    answer: 0, answerText: 'AB',
    hint: 'printf 就是向标准输出流 stdout 写入的 fprintf；注意 puts 会自动换行，fputs 不会！',
    steps: [
      '<code>fprintf(stdout, "A")</code> 打印 <code>A</code>，<code>fputs("B", stdout)</code> 不加换行打印 <code>B</code>，合起来是 <code>AB</code>。'
    ],
    pitfall: '区分 puts("hi")（自动末尾加 \\n）和 fputs("hi", stdout)（不自动加 \\n）！'
  },
  {
    id: 'cfm_17', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '提高',
    sub: 'fgetc 返回值必须用 int 接收而不是 char！', filename: 'c_fgetc_int.c',
    prompt: '用 fgetc / getchar 逐字符读文件时，为什么接收变量 ch 必须声明成 int 而不是 char？',
    code: `int ch;
while ((ch = fgetc(fp)) != EOF) {
    putchar(ch);
}`,
    options: ['EOF 是 -1，必须用 int 才能把 256 种合法字节 (0~255) 与结束标志 -1 区分开', 'char 不能传给 putchar', 'fgetc 每次读 4 个字节', '写 char 会直接编译失败'],
    answer: 0, answerText: '用 int 才能把 0xFF 字节与 EOF (-1) 区分开',
    hint: '如果 char 是有符号的，读到字节 0xFF 会误判成 EOF 提前截断；如果是无符号的，永远不等于 -1 会变死循环！',
    steps: [
      '<code>fgetc</code> 正常返回 <code>0~255</code>（转成 <code>unsigned char</code> 再扩成 <code>int</code>），结束或出错才返回 <code>-1 (EOF)</code>。'
    ],
    pitfall: '面试/408 经典细节点：getchar() 和 fgetc() 的返回类型是 int，不是 char！'
  },
  {
    id: 'cfm_18', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '基础',
    sub: '动态分配结构体并用 -> 读写成员', filename: 'c_malloc_struct.c',
    prompt: '在堆上动态创建一个结构体节点，输出结果是？',
    code: `#include <stdio.h>
#include <stdlib.h>
struct Node { int val; struct Node *next; };
int main() {
    struct Node *n = (struct Node *)malloc(sizeof(struct Node));
    n->val = 88;
    n->next = NULL;
    printf("%d %d", n->val, n->next == NULL);
    free(n);
    return 0;
}`,
    options: ['88 1', '88 0', '0 1', '编译报错'],
    answer: 0, answerText: '88 1',
    hint: '这就是下阶段学单链表时创建节点的标准 C 写法！',
    steps: [
      '申请节点后 <code>n->val = 88</code>，<code>n->next == NULL</code> 为真（1），输出 <code>88 1</code>。'
    ],
    pitfall: '创建链表节点时，千万别忘了把 n->next 初始化为 NULL，否则尾节点的 next 是野指针，遍历链表必崩！'
  },
  {
    id: 'cfm_19', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '提高',
    sub: '不可对偏移后的指针直接 free！', filename: 'c_free_offset.c',
    prompt: '先 p = malloc(16)，再执行了 p++，最后直接 free(p) 会发生什么？',
    code: `int *p = (int *)malloc(4 * sizeof(int));
p++;
free(p); // 致命错误！`,
    options: ['运行时堆损坏崩溃！free 必须传入 malloc 当初返回的原始首地址', '只释放后 3 个 int，安全运行', '正常释放全部 4 个 int', '编译报错'],
    answer: 0, answerText: '堆损坏崩溃：free 只能接收原始堆块首地址',
    hint: '堆管理器在原始首地址前面藏了块大小元数据，把偏移后的地址交给 free 会直接踩坏堆校验！',
    steps: [
      '遍历堆数组请用下标 <code>p[i]</code> 或另开游标指针 <code>int *cur = p;</code>，始终保持原始指针 <code>p</code> 不动用于 <code>free(p)</code>。'
    ],
    pitfall: '永远不要拿原指针 p 去做 p++ 游走，否则一到 free(p) 就会弹出 Visual Studio 堆崩溃框！'
  },
  {
    id: 'cfm_20', lang: 'c', cat: 'c_file_mem', type: 'output', diff: '基础',
    sub: 'memcmp 按字节比较内存块', filename: 'c_memcmp.c',
    prompt: '用 memcmp 比较两个整型数组内容是否完全一致，输出什么？',
    code: `#include <stdio.h>
#include <string.h>
int main() {
    int a[3] = {1, 2, 3};
    int b[3] = {1, 2, 3};
    printf("%d", memcmp(a, b, sizeof(a)) == 0);
    return 0;
}`,
    options: ['1', '0', '3', '12'],
    answer: 0, answerText: '1',
    hint: 'memcmp 比较全部字节完全相等时返回 0，因此 == 0 成立输出 1。',
    steps: [
      '两个数组内容完全一致，<code>memcmp</code> 返回 <code>0</code>，表达式 <code>== 0</code> 为真输出 <code>1</code>。'
    ],
    pitfall: '注意不要用 memcmp 直接比较含填充空洞（padding）的结构体，因为填充字节里的未初始化垃圾值可能不一样！'
  },

  // ==================== C 文件与动态内存专项 VS 找 Bug (5 题：bug_41 ~ bug_45) ====================
  {
    id: 'bug_41', lang: 'c', cat: 'vs_bug', type: 'bug', diff: '基础',
    sub: 'malloc 漏乘 sizeof(int) 导致堆越界崩溃', filename: 'malloc_oob_bug.c',
    prompt: '想动态申请 10 个 int，结果 VS Debug 在 free(p) 时弹出 "HEAP CORRUPTION DETECTED"！点出源头行！',
    vsSymptom: 'Debug Error! HEAP CORRUPTION DETECTED: after Normal block',
    code: `#include <stdio.h>
#include <stdlib.h>
int main() {
    int *p = (int *)malloc(10);
    for (int i = 0; i < 10; i++) p[i] = i;
    printf("%d", p[9]);
    free(p);
    return 0;
}`,
    bugLines: [4],
    options: [
      '第 4 行 malloc(10) 只申请了 10 字节（装不下 10 个 4 字节 int = 40 字节），后面写入越界破坏了堆尾哨兵；应写 malloc(10 * sizeof(int))',
      '第 5 行循环应该从 i = 1 开始',
      '第 7 行不需要调用 free(p)',
      '第 4 行不能强转成 (int*)'
    ],
    answer: 0, answerText: 'Bug 在第 4 行：malloc 参数单位是字节，漏乘 sizeof(int)',
    fixDiff: {
      before: 'int *p = (int *)malloc(10);',
      after: 'int *p = (int *)malloc(10 * sizeof(int));'
    },
    steps: [
      '<code>malloc(n)</code> 申请的是 <code>n</code> 字节不是 <code>n</code> 个元素，10 个 <code>int</code> 需要 <code>10 * sizeof(int) = 40</code> 字节。',
      '写入 <code>p[3..9]</code> 踩烂了堆块末尾的保护字节，VS Debug 在 <code>free(p)</code> 时检测到堆损坏直接报错。'
    ],
    pitfall: '看到 VS 报 HEAP CORRUPTION DETECTED，第一反应查 malloc 大小漏没漏乘 sizeof、或者有没有下标写越界！'
  },
  {
    id: 'bug_42', lang: 'c', cat: 'vs_bug', type: 'bug', diff: '基础',
    sub: 'fopen 失败返回 NULL 未判空直接 fprintf 崩溃', filename: 'fopen_null_bug.c',
    prompt: '试图读取一个不存在的目录里的文件，程序没有友好提示而是直接崩出 0xC0000005！点出缺少判空保护的位置！',
    vsSymptom: '引发了异常: 读取访问权限冲突 (0xC0000005)，stream 是 nullptr',
    code: `#define _CRT_SECURE_NO_WARNINGS
#include <stdio.h>
int main() {
    FILE *fp = fopen("Z:/no_such_dir/a.txt", "r");
    char line[64];
    fgets(line, sizeof(line), fp);
    fclose(fp);
    return 0;
}`,
    bugLines: [4, 6],
    options: [
      '第 4、6 行：fopen 失败时会返回 NULL，未加 if (!fp) 检查就直接传给 fgets 导致空指针崩溃',
      '第 5 行 line 数组太小',
      '第 7 行应该用 free(fp) 而不是 fclose(fp)',
      '第 4 行路径不能用正斜杠 /'
    ],
    answer: 0, answerText: 'Bug 在第 4-6 行：未检查 fopen 返回值是否为 NULL',
    fixDiff: {
      before: 'FILE *fp = fopen("Z:/no_such_dir/a.txt", "r");\nchar line[64];\nfgets(line, sizeof(line), fp);',
      after: 'FILE *fp = fopen("Z:/no_such_dir/a.txt", "r");\nif (!fp) { perror("打开失败"); return 1; }\nchar line[64];\nfgets(line, sizeof(line), fp);'
    },
    steps: [
      '任何磁盘 I/O 都可能失败（路径错、文件不存在、无权限），<code>fopen</code> 失败后返回 <code>NULL</code>。',
      '把 <code>NULL</code> 传给 <code>fgets</code> / <code>fscanf</code> / <code>fclose</code> 会立刻触发空指针崩溃。'
    ],
    pitfall: '写完 fopen 紧接着下一行必写 if (!fp) return 1;，不要赌文件一定存在！'
  },
  {
    id: 'bug_43', lang: 'c', cat: 'vs_bug', type: 'bug', diff: '提高',
    sub: '偏移后的动态内存指针直接传入 free 崩溃', filename: 'free_moved_bug.c',
    prompt: '用指针 p++ 遍历完堆数组后调用 free(p)，VS 直接中断报无效堆地址！点出酿成大祸的行！',
    vsSymptom: 'Debug Assertion Failed! _CrtIsValidHeapPointer(block)',
    code: `#include <stdio.h>
#include <stdlib.h>
int main() {
    int *p = (int *)malloc(3 * sizeof(int));
    for (int i = 0; i < 3; i++) {
        *p = i;
        p++;
    }
    free(p);
    return 0;
}`,
    bugLines: [7, 9],
    options: [
      '第 7、9 行：循环里把 p 往后移了 3 格，free(p) 传入的不再是 malloc 返回的首地址导致断言崩溃！应保留原指针或用 p[i]',
      '第 4 行不能在循环里给堆内存赋值',
      '第 6 行应该写成 p = i;',
      '第 9 行应该写成 free(*p);'
    ],
    answer: 0, answerText: 'Bug 在第 7、9 行：修改了原始堆指针 p 后再 free(p)',
    fixDiff: {
      before: 'for (int i = 0; i < 3; i++) { *p = i; p++; }\nfree(p);',
      after: 'for (int i = 0; i < 3; i++) p[i] = i;\nfree(p); // p 始终保持原始首地址'
    },
    steps: [
      '循环结束后 <code>p</code> 指向原堆块末尾后面，传入 <code>free(p)</code> 立刻触发 VS <code>_CrtIsValidHeapPointer</code> 断言失败。'
    ],
    pitfall: '用下标 p[i] 既清晰又绝对不会弄丢堆块首地址！'
  },
  {
    id: 'bug_44', lang: 'c', cat: 'vs_bug', type: 'bug', diff: '提高',
    sub: 'realloc 直接覆盖原指针导致扩容失败时内存泄漏', filename: 'realloc_leak_bug.c',
    prompt: '下面扩容代码有个在安全审计和面试里必扣分的内存泄漏隐患！点出高危行！',
    vsSymptom: '代码审查警告 C6308：realloc 可能返回空指针，导致原内存块泄漏',
    code: `#include <stdlib.h>
int main() {
    int *p = (int *)malloc(100 * sizeof(int));
    if (!p) return 1;
    p = (int *)realloc(p, 1000000000ULL * sizeof(int));
    free(p);
    return 0;
}`,
    bugLines: [5],
    options: [
      '第 5 行直接把 realloc 结果覆盖给 p：若内存不足返回 NULL，原来 malloc 的 400 字节地址就彻底丢失泄漏了！应先用临时指针 tmp 接收判空后再赋给 p',
      '第 6 行不能在 realloc 后调用 free',
      '第 3 行申请 100 个 int 太大',
      '第 5 行 realloc 第一个参数应该传 &p'
    ],
    answer: 0, answerText: 'Bug 在第 5 行：直接 p = realloc(p, ...) 会在失败时丢失旧地址造成内存泄漏',
    fixDiff: {
      before: 'p = (int *)realloc(p, newSize);',
      after: 'int *tmp = (int *)realloc(p, newSize);\nif (tmp) p = tmp;\nelse { free(p); return 1; }'
    },
    steps: [
      '<code>realloc</code> 失败时不会释放旧块，只是返回 <code>NULL</code>；直接写 <code>p = realloc(p, ...)</code> 会把旧地址冲掉，再也无法 <code>free</code>。'
    ],
    pitfall: 'Visual Studio 的静态分析会直接标绿线警告 C6308，记住 realloc 永远先接给临时指针 tmp！'
  },
  {
    id: 'bug_45', lang: 'c', cat: 'vs_bug', type: 'bug', diff: '基础',
    sub: '用 while(!feof(fp)) 读文件导致最后一行重复输出', filename: 'feof_dup_bug.c',
    prompt: '文件 nums.txt 里只有 "10 20 30" 三个数，程序却打印出了 "10 20 30 30"！点出造成多打一次 30 的循环条件行！',
    vsSymptom: '输出结果：10 20 30 30（最后一个数莫名重复了一遍）',
    code: `#define _CRT_SECURE_NO_WARNINGS
#include <stdio.h>
int main() {
    FILE *fp = fopen("nums.txt", "r");
    if (!fp) return 1;
    int x = 0;
    while (!feof(fp)) {
        fscanf(fp, "%d", &x);
        printf("%d ", x);
    }
    fclose(fp);
    return 0;
}`,
    bugLines: [7, 8],
    options: [
      '第 7-8 行：读完 30 时 feof 还未置真，再进循环 fscanf 失败但没改 x，又把旧的 30 打了一遍！应改为 while (fscanf(fp, "%d", &x) == 1)',
      '第 6 行 x 不该初始化为 0',
      '第 9 行 printf 不该加空格',
      '第 11 行 fclose 应该放循环里'
    ],
    answer: 0, answerText: 'Bug 在第 7-8 行：误用 while(!feof(fp)) 导致末尾数据重复输出',
    fixDiff: {
      before: 'while (!feof(fp)) {\n    fscanf(fp, "%d", &x);\n    printf("%d ", x);\n}',
      after: 'while (fscanf(fp, "%d", &x) == 1) {\n    printf("%d ", x);\n}'
    },
    steps: [
      '<code>feof(fp)</code> 只在“尝试读取并撞到文件尾失败之后”才返回非零，因此循环会多空转最后一圈。'
    ],
    pitfall: '用 while (fscanf(...) == 1) 或 while (fgets(...) != NULL) 一劳永逸告别末尾多读一行！'
  }
];
