<?php

namespace ShipFast\LiveEdit\Support;

/**
 * Code in a post, coloured where it is drawn rather than in the reader's browser: no script on the published page,
 * and the colours are the template's own (the classes The Founder Engineer's code is written in: t-c a comment, t-s a
 * string, t-k a keyword, t-n a number, t-f a function or a key). One pass over the code, token by token, each token
 * escaped as it is written, so nothing the owner typed is ever markup.
 */
final class CodeColours
{
    /** The languages a code block offers, by the name its class carries (lang-<name>), with the words a person reads. */
    public const LANGUAGES = [
        'text' => 'Plain text', 'js' => 'JavaScript', 'ts' => 'TypeScript', 'php' => 'PHP', 'python' => 'Python',
        'sql' => 'SQL', 'shell' => 'Shell', 'go' => 'Go', 'ruby' => 'Ruby', 'java' => 'Java', 'kotlin' => 'Kotlin',
        'swift' => 'Swift', 'rust' => 'Rust', 'c' => 'C', 'cpp' => 'C++', 'csharp' => 'C#', 'dart' => 'Dart',
        'html' => 'HTML', 'css' => 'CSS', 'json' => 'JSON', 'yaml' => 'YAML',
    ];

    /** Other names a language is written as, in a fence (```bash) or a class (language-javascript). */
    private const ALIASES = [
        'javascript' => 'js', 'jsx' => 'js', 'mjs' => 'js', 'node' => 'js', 'typescript' => 'ts', 'tsx' => 'ts',
        'py' => 'python', 'bash' => 'shell', 'sh' => 'shell', 'zsh' => 'shell', 'console' => 'shell', 'terminal' => 'shell',
        'golang' => 'go', 'rb' => 'ruby', 'kt' => 'kotlin', 'rs' => 'rust', 'c++' => 'cpp', 'cs' => 'csharp', 'c#' => 'csharp',
        'xml' => 'html', 'svg' => 'html', 'vue' => 'html', 'blade' => 'html', 'scss' => 'css', 'yml' => 'yaml',
        'plain' => 'text', 'plaintext' => 'text', 'txt' => 'text', 'mysql' => 'sql', 'postgres' => 'sql', 'postgresql' => 'sql',
    ];

    private const KEYWORDS = [
        'js' => 'async await break case catch class const continue debugger default delete do else export extends false finally for from function get if import in instanceof let new null of return set static super switch this throw true try typeof undefined var void while with yield',
        'ts' => 'abstract any as async await boolean break case catch class const constructor continue declare default delete do else enum export extends false finally for from function get if implements import in infer instanceof interface keyof let module namespace never new null number object of private protected public readonly return set static string super switch this throw true try type typeof undefined unknown var void while yield',
        'php' => 'abstract and array as break callable case catch class clone const continue declare default do echo else elseif empty enddeclare endfor endforeach endif endswitch endwhile enum extends false final finally fn for foreach function global goto if implements include include_once instanceof insteadof interface isset list match namespace new null or print private protected public readonly require require_once return self static switch throw trait true try unset use var while xor yield int string float bool void mixed never',
        'python' => 'and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return self True try while with yield',
        'sql' => 'add all alter and as asc begin between by case check column commit constraint create cross database default delete desc distinct drop else end exists foreign from full group having if in index inner insert into is join key left like limit not null offset on or order outer primary references returning right rollback select set table then transaction union unique update using values view when where with true false bigserial smallserial smallint real numeric bigint boolean char date decimal integer int jsonb serial text timestamp timestamptz uuid varchar count sum avg min max now coalesce',
        'shell' => 'if then else elif fi for while until do done case esac in function return export local readonly unset echo cd sudo source exit set',
        'go' => 'break case chan const continue default defer else fallthrough false for func go goto if import interface map nil package range return select struct switch true type var string int int64 error bool byte rune float64',
        'ruby' => 'alias and begin break case class def defined? do else elsif end ensure false for if in module next nil not or redo rescue retry return self super then true undef unless until when while yield require attr_accessor',
        'java' => 'abstract boolean break byte case catch char class const continue default do double else enum extends false final finally float for if implements import instanceof int interface long new null package private protected public return short static super switch this throw throws true try var void while record',
        'kotlin' => 'as break class continue data do else false for fun if in interface is null object package return sealed super this throw true try typealias val var when while suspend override private public internal',
        'swift' => 'as break case catch class continue default defer do else enum extension false for func guard if import in init let nil private protocol public return self static struct super switch throw throws true try var where while async await',
        'rust' => 'as async await break const continue crate else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while Some None Ok Err',
        'c' => 'auto break case char const continue default do double else enum extern float for goto if int long register return short signed sizeof static struct switch typedef union unsigned void volatile while NULL include define',
        'cpp' => 'auto bool break case catch char class const constexpr continue default delete do double else enum explicit false float for friend if inline int long namespace new nullptr operator private protected public return short static struct switch template this throw true try typedef typename using virtual void while include define std',
        'csharp' => 'abstract as async await base bool break case catch class const continue decimal default delegate do double else enum false finally float for foreach if in int interface internal is long namespace new null object out override private protected public readonly record ref return sealed static string struct switch this throw true try using var virtual void while',
        'dart' => 'abstract as async await break case catch class const continue default do else enum extends false final finally for if import in is late new null required return static super switch this throw true try var void while with',
        'css' => 'important media supports keyframes import from to',
        'json' => 'true false null',
        'yaml' => 'true false null yes no on off',
    ];

    public static function language(?string $name): string
    {
        $name = strtolower(trim((string) $name));
        $name = (string) preg_replace('/^(lang|language)-/', '', $name);

        return isset(self::LANGUAGES[$name]) ? $name : (self::ALIASES[$name] ?? 'text');
    }

    /** The code as HTML: every character escaped, the tokens a reader tells apart wrapped in the template's classes. */
    public static function marked(string $code, ?string $language): string
    {
        $language = self::language($language);
        $code = str_replace(["\r\n", "\r"], "\n", $code);

        if ($language === 'text') {
            return self::escape($code);
        }
        if ($language === 'html') {
            return self::markup($code);
        }

        $comments = match ($language) {
            'python', 'shell', 'ruby', 'yaml' => '#[^\n]*',
            'sql' => '--[^\n]*|\/\*[\s\S]*?\*\/',
            'php' => '\/\/[^\n]*|#(?!\[)[^\n]*|\/\*[\s\S]*?\*\/',
            'css' => '\/\*[\s\S]*?\*\/',
            'json' => '(?!)',
            default => '\/\/[^\n]*|\/\*[\s\S]*?\*\/',
        };
        $strings = match ($language) {
            'python' => '(?:[rbfu]{0,2})(?:"""[\s\S]*?"""|\'\'\'[\s\S]*?\'\'\'|"(?:\\\\.|[^"\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\n])*\')',
            'js', 'ts' => '`(?:\\\\.|[^`\\\\])*`|"(?:\\\\.|[^"\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\n])*\'',
            'go', 'rust' => '`[^`]*`|"(?:\\\\.|[^"\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\n])\'',
            default => '"(?:\\\\.|[^"\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\n])*\'',
        };
        $words = array_flip(preg_split('/\s+/', self::KEYWORDS[$language] ?? ''));
        $lower = in_array($language, ['sql'], true);
        $pattern = '/(?<c>'.$comments.')|(?<s>'.$strings.')|(?<n>\b(?:0x[0-9a-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?)\b)'
            .'|(?<v>\$[A-Za-z_][A-Za-z0-9_]*|\$\{[^}\n]*\})|(?<w>[A-Za-z_@][A-Za-z0-9_?!-]*)|(?<o>[\s\S])/u';

        $out = '';
        preg_match_all($pattern, $code, $tokens, PREG_SET_ORDER | PREG_UNMATCHED_AS_NULL);
        $count = count($tokens);
        for ($at = 0; $at < $count; $at++) {
            $token = $tokens[$at];
            if ($token['c'] !== null) {
                $out .= self::wrapped('t-c', $token['c']);
            } elseif ($token['s'] !== null) {
                // a key in JSON or YAML-like objects ("name": ...) reads as a key, not a string
                $next = self::nextSolid($tokens, $at + 1);
                $out .= self::wrapped(in_array($language, ['json'], true) && $next === ':' ? 't-f' : 't-s', $token['s']);
            } elseif ($token['n'] !== null) {
                $out .= self::wrapped('t-n', $token['n']);
            } elseif ($token['v'] !== null) {
                $out .= self::wrapped($language === 'shell' || $language === 'php' ? 't-f' : 't-s', $token['v']);
            } elseif ($token['w'] !== null) {
                $word = $token['w'];
                $next = self::nextSolid($tokens, $at + 1);
                if (isset($words[$lower ? strtolower($word) : $word]) || ($language === 'css' && str_starts_with($word, '@'))) {
                    $out .= self::wrapped('t-k', $word);
                } elseif ($next === '(' || ($language === 'yaml' && $next === ':') || ($language === 'css' && $next === ':')) {
                    $out .= self::wrapped('t-f', $word);
                } else {
                    $out .= self::escape($word);
                }
            } else {
                $out .= self::escape((string) $token['o']);
            }
        }

        return $out;
    }

    /** HTML and XML: comments, tag names, attribute names and their values. */
    private static function markup(string $code): string
    {
        $out = '';
        $pattern = '/(?<c><!--[\s\S]*?-->)|(?<t><\/?[A-Za-z][\w:-]*)(?<a>[^<>]*?)(?<e>\/?>)|(?<o>[\s\S])/u';
        preg_match_all($pattern, $code, $tokens, PREG_SET_ORDER | PREG_UNMATCHED_AS_NULL);
        foreach ($tokens as $token) {
            if ($token['c'] !== null) {
                $out .= self::wrapped('t-c', $token['c']);
            } elseif ($token['t'] !== null) {
                $out .= self::wrapped('t-k', $token['t']);
                $out .= (string) preg_replace_callback('/([\w:@.-]+)(\s*=\s*)("[^"]*"|\'[^\']*\'|[^\s>]+)?|([\s\S])/u', function (array $part): string {
                    if (($part[1] ?? '') !== '') {
                        return self::wrapped('t-f', $part[1]).self::escape($part[2] ?? '').(isset($part[3]) && $part[3] !== '' ? self::wrapped('t-s', $part[3]) : '');
                    }

                    return self::escape($part[4] ?? $part[0]);
                }, (string) $token['a']);
                $out .= self::wrapped('t-k', (string) $token['e']);
            } else {
                $out .= self::escape((string) $token['o']);
            }
        }

        return $out;
    }

    /** @param list<array<string, string|null>> $tokens */
    private static function nextSolid(array $tokens, int $from): ?string
    {
        for ($at = $from, $count = count($tokens); $at < $count; $at++) {
            $one = $tokens[$at]['o'] ?? null;
            if ($one === null) {
                return null;
            }
            if (trim($one) !== '') {
                return $one;
            }
            if ($one === "\n") {
                return null;
            }
        }

        return null;
    }

    private static function wrapped(string $class, string $text): string
    {
        return '<span class="'.$class.'">'.self::escape($text).'</span>';
    }

    private static function escape(string $text): string
    {
        return htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE | ENT_HTML5, 'UTF-8');
    }
}
