// Standalone Brazilian Portuguese neural speech worker
// SPDX-License-Identifier: GPL-3.0-only
// Adaptation dated 2026-12-17. Includes a dedicated browser interface, offline cache,
// style blending, Portuguese pronunciation, phoneme alignment and 24 kHz WAVE output.
// The worker communicates with the app by plain messages. No track text, synthesized
// audio or other user data is sent to model hosts. Weights and WebAssembly binaries
// are fetched on explicit installation, then verified with pinned SHA-256 hashes.
// This separate worker is distributed without any warranty. See the licenses below.
//
// Kokoro-82M v1.0, Hexgrad and contributors, Apache-2.0
// https://huggingface.co/hexgrad/Kokoro-82M
// https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX
// https://registry.npmjs.org/kokoro-q8-shards/-/kokoro-q8-shards-1.0.0.tgz
// https://registry.npmjs.org/kokoro-js/-/kokoro-js-1.2.1.tgz
// The original models are unchanged at rest. The loaded graph exposes one extra
// internal output for timing and the original pf_dora and af_heart style tables
// are mixed at the introduction’s row 139 (zero-based index 138). Vocabulary from kokoro-onnx
// 0.6.1 (https://github.com/thewh1teagle/kokoro-onnx), MIT.
//
// ONNX Runtime Web 1.21.0
// https://github.com/microsoft/onnxruntime/tree/v1.21.0
// https://registry.npmjs.org/onnxruntime-web/-/onnxruntime-web-1.21.0.tgz
// The single-threaded bootstrap is bundled locally with its browser factory.
// MIT License
// Copyright (c) Microsoft Corporation. All rights reserved.
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
//
// eSpeak NG 724808c, GPLv3, used only for grapheme-to-phoneme conversion.
// https://github.com/espeak-ng/espeak-ng/tree/724808c
// JS bindings and native build instructions in espeak-phonemizer 0.2.0
// https://registry.npmjs.org/espeak-phonemizer/-/espeak-phonemizer-0.2.0.tgz
// Package git commit e50f86a118c2d3bf7a406f28101d6118709ef391
//
// MIT License
//
// Copyright (c) 2025 github.com/thewh1teagle
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
//
// # Third-party notices
//
// ## eSpeak NG
//
// This repository builds and redistributes [eSpeak NG](https://github.com/espeak-ng/espeak-ng)
// (source and compiled `espeak-ng-data`) as a WebAssembly module.
//
// - Vendored at `vendor/espeak-ng`, pinned to commit `724808c` (the same commit
//   [piper1-gpl](https://github.com/OHF-Voice/piper1-gpl) pins in its `CMakeLists.txt`,
//   chosen because it includes `espeak_TextToPhonemesWithTerminator`, which is not in
//   any tagged espeak-ng release as of this writing).
// - License: GNU General Public License v3.0 (see `LICENSE` at the root of this repo,
//   copied verbatim from `vendor/espeak-ng/COPYING`).
//
// ## ucd-tools
//
// espeak-ng vendors [ucd-tools](https://github.com/rhdunn/ucd-tools) directly under
// `vendor/espeak-ng/src/ucd-tools` (not as a separate submodule at the pinned commit).
// License: see `vendor/espeak-ng/src/ucd-tools/COPYING`.
//
// ## piper1-gpl / piper-phonemize
//
// The build flags used in `scripts/build-espeak-ng.sh` and the `initialize`/`setVoice`/
// `getPhonemes` shape of `src/espeak.mjs` are modeled directly on
// [OHF-Voice/piper1-gpl](https://github.com/OHF-Voice/piper1-gpl)'s `CMakeLists.txt` and
// `src/piper/espeakbridge.c`, for phonemization parity with piper voices. No piper1-gpl
// code is redistributed by this repository.
//
//                                  Apache License
//                            Version 2.0, January 2004
//                         http://www.apache.org/licenses/
//
//    TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION
//
//    1. Definitions.
//
//       "License" shall mean the terms and conditions for use, reproduction,
//       and distribution as defined by Sections 1 through 9 of this document.
//
//       "Licensor" shall mean the copyright owner or entity authorized by
//       the copyright owner that is granting the License.
//
//       "Legal Entity" shall mean the union of the acting entity and all
//       other entities that control, are controlled by, or are under common
//       control with that entity. For the purposes of this definition,
//       "control" means (i) the power, direct or indirect, to cause the
//       direction or management of such entity, whether by contract or
//       otherwise, or (ii) ownership of fifty percent (50%) or more of the
//       outstanding shares, or (iii) beneficial ownership of such entity.
//
//       "You" (or "Your") shall mean an individual or Legal Entity
//       exercising permissions granted by this License.
//
//       "Source" form shall mean the preferred form for making modifications,
//       including but not limited to software source code, documentation
//       source, and configuration files.
//
//       "Object" form shall mean any form resulting from mechanical
//       transformation or translation of a Source form, including but
//       not limited to compiled object code, generated documentation,
//       and conversions to other media types.
//
//       "Work" shall mean the work of authorship, whether in Source or
//       Object form, made available under the License, as indicated by a
//       copyright notice that is included in or attached to the work
//       (an example is provided in the Appendix below).
//
//       "Derivative Works" shall mean any work, whether in Source or Object
//       form, that is based on (or derived from) the Work and for which the
//       editorial revisions, annotations, elaborations, or other modifications
//       represent, as a whole, an original work of authorship. For the purposes
//       of this License, Derivative Works shall not include works that remain
//       separable from, or merely link (or bind by name) to the interfaces of,
//       the Work and Derivative Works thereof.
//
//       "Contribution" shall mean any work of authorship, including
//       the original version of the Work and any modifications or additions
//       to that Work or Derivative Works thereof, that is intentionally
//       submitted to Licensor for inclusion in the Work by the copyright owner
//       or by an individual or Legal Entity authorized to submit on behalf of
//       the copyright owner. For the purposes of this definition, "submitted"
//       means any form of electronic, verbal, or written communication sent
//       to the Licensor or its representatives, including but not limited to
//       communication on electronic mailing lists, source code control systems,
//       and issue tracking systems that are managed by, or on behalf of, the
//       Licensor for the purpose of discussing and improving the Work, but
//       excluding communication that is conspicuously marked or otherwise
//       designated in writing by the copyright owner as "Not a Contribution."
//
//       "Contributor" shall mean Licensor and any individual or Legal Entity
//       on behalf of whom a Contribution has been received by Licensor and
//       subsequently incorporated within the Work.
//
//    2. Grant of Copyright License. Subject to the terms and conditions of
//       this License, each Contributor hereby grants to You a perpetual,
//       worldwide, non-exclusive, no-charge, royalty-free, irrevocable
//       copyright license to reproduce, prepare Derivative Works of,
//       publicly display, publicly perform, sublicense, and distribute the
//       Work and such Derivative Works in Source or Object form.
//
//    3. Grant of Patent License. Subject to the terms and conditions of
//       this License, each Contributor hereby grants to You a perpetual,
//       worldwide, non-exclusive, no-charge, royalty-free, irrevocable
//       (except as stated in this section) patent license to make, have made,
//       use, offer to sell, sell, import, and otherwise transfer the Work,
//       where such license applies only to those patent claims licensable
//       by such Contributor that are necessarily infringed by their
//       Contribution(s) alone or by combination of their Contribution(s)
//       with the Work to which such Contribution(s) was submitted. If You
//       institute patent litigation against any entity (including a
//       cross-claim or counterclaim in a lawsuit) alleging that the Work
//       or a Contribution incorporated within the Work constitutes direct
//       or contributory patent infringement, then any patent licenses
//       granted to You under this License for that Work shall terminate
//       as of the date such litigation is filed.
//
//    4. Redistribution. You may reproduce and distribute copies of the
//       Work or Derivative Works thereof in any medium, with or without
//       modifications, and in Source or Object form, provided that You
//       meet the following conditions:
//
//       (a) You must give any other recipients of the Work or
//           Derivative Works a copy of this License; and
//
//       (b) You must cause any modified files to carry prominent notices
//           stating that You changed the files; and
//
//       (c) You must retain, in the Source form of any Derivative Works
//           that You distribute, all copyright, patent, trademark, and
//           attribution notices from the Source form of the Work,
//           excluding those notices that do not pertain to any part of
//           the Derivative Works; and
//
//       (d) If the Work includes a "NOTICE" text file as part of its
//           distribution, then any Derivative Works that You distribute must
//           include a readable copy of the attribution notices contained
//           within such NOTICE file, excluding those notices that do not
//           pertain to any part of the Derivative Works, in at least one
//           of the following places: within a NOTICE text file distributed
//           as part of the Derivative Works; within the Source form or
//           documentation, if provided along with the Derivative Works; or,
//           within a display generated by the Derivative Works, if and
//           wherever such third-party notices normally appear. The contents
//           of the NOTICE file are for informational purposes only and
//           do not modify the License. You may add Your own attribution
//           notices within Derivative Works that You distribute, alongside
//           or as an addendum to the NOTICE text from the Work, provided
//           that such additional attribution notices cannot be construed
//           as modifying the License.
//
//       You may add Your own copyright statement to Your modifications and
//       may provide additional or different license terms and conditions
//       for use, reproduction, or distribution of Your modifications, or
//       for any such Derivative Works as a whole, provided Your use,
//       reproduction, and distribution of the Work otherwise complies with
//       the conditions stated in this License.
//
//    5. Submission of Contributions. Unless You explicitly state otherwise,
//       any Contribution intentionally submitted for inclusion in the Work
//       by You to the Licensor shall be under the terms and conditions of
//       this License, without any additional terms or conditions.
//       Notwithstanding the above, nothing herein shall supersede or modify
//       the terms of any separate license agreement you may have executed
//       with Licensor regarding such Contributions.
//
//    6. Trademarks. This License does not grant permission to use the trade
//       names, trademarks, service marks, or product names of the Licensor,
//       except as required for reasonable and customary use in describing the
//       origin of the Work and reproducing the content of the NOTICE file.
//
//    7. Disclaimer of Warranty. Unless required by applicable law or
//       agreed to in writing, Licensor provides the Work (and each
//       Contributor provides its Contributions) on an "AS IS" BASIS,
//       WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
//       implied, including, without limitation, any warranties or conditions
//       of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
//       PARTICULAR PURPOSE. You are solely responsible for determining the
//       appropriateness of using or redistributing the Work and assume any
//       risks associated with Your exercise of permissions under this License.
//
//    8. Limitation of Liability. In no event and under no legal theory,
//       whether in tort (including negligence), contract, or otherwise,
//       unless required by applicable law (such as deliberate and grossly
//       negligent acts) or agreed to in writing, shall any Contributor be
//       liable to You for damages, including any direct, indirect, special,
//       incidental, or consequential damages of any character arising as a
//       result of this License or out of the use or inability to use the
//       Work (including but not limited to damages for loss of goodwill,
//       work stoppage, computer failure or malfunction, or any and all
//       other commercial damages or losses), even if such Contributor
//       has been advised of the possibility of such damages.
//
//    9. Accepting Warranty or Additional Liability. While redistributing
//       the Work or Derivative Works thereof, You may choose to offer,
//       and charge a fee for, acceptance of support, warranty, indemnity,
//       or other liability obligations and/or rights consistent with this
//       License. However, in accepting such obligations, You may act only
//       on Your own behalf and on Your sole responsibility, not on behalf
//       of any other Contributor, and only if You agree to indemnify,
//       defend, and hold each Contributor harmless for any liability
//       incurred by, or claims asserted against, such Contributor by reason
//       of your accepting any such warranty or additional liability.
//
//    END OF TERMS AND CONDITIONS
//
//    APPENDIX: How to apply the Apache License to your work.
//
//       To apply the Apache License to your work, attach the following
//       boilerplate notice, with the fields enclosed by brackets "[]"
//       replaced with your own identifying information. (Don't include
//       the brackets!)  The text should be enclosed in the appropriate
//       comment syntax for the file format. We also recommend that a
//       file or class name and description of purpose be included on the
//       same "printed page" as the copyright notice for easier
//       identification within third-party archives.
//
//    Copyright [yyyy] [name of copyright owner]
//
//    Licensed under the Apache License, Version 2.0 (the "License");
//    you may not use this file except in compliance with the License.
//    You may obtain a copy of the License at
//
//        http://www.apache.org/licenses/LICENSE-2.0
//
//    Unless required by applicable law or agreed to in writing, software
//    distributed under the License is distributed on an "AS IS" BASIS,
//    WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
//    See the License for the specific language governing permissions and
//    limitations under the License.
//
//                     GNU GENERAL PUBLIC LICENSE
//                        Version 3, 29 June 2007
//
//  Copyright (C) 2007 Free Software Foundation, Inc. <http://fsf.org/>
//  Everyone is permitted to copy and distribute verbatim copies
//  of this license document, but changing it is not allowed.
//
//                             Preamble
//
//   The GNU General Public License is a free, copyleft license for
// software and other kinds of works.
//
//   The licenses for most software and other practical works are designed
// to take away your freedom to share and change the works.  By contrast,
// the GNU General Public License is intended to guarantee your freedom to
// share and change all versions of a program--to make sure it remains free
// software for all its users.  We, the Free Software Foundation, use the
// GNU General Public License for most of our software; it applies also to
// any other work released this way by its authors.  You can apply it to
// your programs, too.
//
//   When we speak of free software, we are referring to freedom, not
// price.  Our General Public Licenses are designed to make sure that you
// have the freedom to distribute copies of free software (and charge for
// them if you wish), that you receive source code or can get it if you
// want it, that you can change the software or use pieces of it in new
// free programs, and that you know you can do these things.
//
//   To protect your rights, we need to prevent others from denying you
// these rights or asking you to surrender the rights.  Therefore, you have
// certain responsibilities if you distribute copies of the software, or if
// you modify it: responsibilities to respect the freedom of others.
//
//   For example, if you distribute copies of such a program, whether
// gratis or for a fee, you must pass on to the recipients the same
// freedoms that you received.  You must make sure that they, too, receive
// or can get the source code.  And you must show them these terms so they
// know their rights.
//
//   Developers that use the GNU GPL protect your rights with two steps:
// (1) assert copyright on the software, and (2) offer you this License
// giving you legal permission to copy, distribute and/or modify it.
//
//   For the developers' and authors' protection, the GPL clearly explains
// that there is no warranty for this free software.  For both users' and
// authors' sake, the GPL requires that modified versions be marked as
// changed, so that their problems will not be attributed erroneously to
// authors of previous versions.
//
//   Some devices are designed to deny users access to install or run
// modified versions of the software inside them, although the manufacturer
// can do so.  This is fundamentally incompatible with the aim of
// protecting users' freedom to change the software.  The systematic
// pattern of such abuse occurs in the area of products for individuals to
// use, which is precisely where it is most unacceptable.  Therefore, we
// have designed this version of the GPL to prohibit the practice for those
// products.  If such problems arise substantially in other domains, we
// stand ready to extend this provision to those domains in future versions
// of the GPL, as needed to protect the freedom of users.
//
//   Finally, every program is threatened constantly by software patents.
// States should not allow patents to restrict development and use of
// software on general-purpose computers, but in those that do, we wish to
// avoid the special danger that patents applied to a free program could
// make it effectively proprietary.  To prevent this, the GPL assures that
// patents cannot be used to render the program non-free.
//
//   The precise terms and conditions for copying, distribution and
// modification follow.
//
//                        TERMS AND CONDITIONS
//
//   0. Definitions.
//
//   "This License" refers to version 3 of the GNU General Public License.
//
//   "Copyright" also means copyright-like laws that apply to other kinds of
// works, such as semiconductor masks.
//
//   "The Program" refers to any copyrightable work licensed under this
// License.  Each licensee is addressed as "you".  "Licensees" and
// "recipients" may be individuals or organizations.
//
//   To "modify" a work means to copy from or adapt all or part of the work
// in a fashion requiring copyright permission, other than the making of an
// exact copy.  The resulting work is called a "modified version" of the
// earlier work or a work "based on" the earlier work.
//
//   A "covered work" means either the unmodified Program or a work based
// on the Program.
//
//   To "propagate" a work means to do anything with it that, without
// permission, would make you directly or secondarily liable for
// infringement under applicable copyright law, except executing it on a
// computer or modifying a private copy.  Propagation includes copying,
// distribution (with or without modification), making available to the
// public, and in some countries other activities as well.
//
//   To "convey" a work means any kind of propagation that enables other
// parties to make or receive copies.  Mere interaction with a user through
// a computer network, with no transfer of a copy, is not conveying.
//
//   An interactive user interface displays "Appropriate Legal Notices"
// to the extent that it includes a convenient and prominently visible
// feature that (1) displays an appropriate copyright notice, and (2)
// tells the user that there is no warranty for the work (except to the
// extent that warranties are provided), that licensees may convey the
// work under this License, and how to view a copy of this License.  If
// the interface presents a list of user commands or options, such as a
// menu, a prominent item in the list meets this criterion.
//
//   1. Source Code.
//
//   The "source code" for a work means the preferred form of the work
// for making modifications to it.  "Object code" means any non-source
// form of a work.
//
//   A "Standard Interface" means an interface that either is an official
// standard defined by a recognized standards body, or, in the case of
// interfaces specified for a particular programming language, one that
// is widely used among developers working in that language.
//
//   The "System Libraries" of an executable work include anything, other
// than the work as a whole, that (a) is included in the normal form of
// packaging a Major Component, but which is not part of that Major
// Component, and (b) serves only to enable use of the work with that
// Major Component, or to implement a Standard Interface for which an
// implementation is available to the public in source code form.  A
// "Major Component", in this context, means a major essential component
// (kernel, window system, and so on) of the specific operating system
// (if any) on which the executable work runs, or a compiler used to
// produce the work, or an object code interpreter used to run it.
//
//   The "Corresponding Source" for a work in object code form means all
// the source code needed to generate, install, and (for an executable
// work) run the object code and to modify the work, including scripts to
// control those activities.  However, it does not include the work's
// System Libraries, or general-purpose tools or generally available free
// programs which are used unmodified in performing those activities but
// which are not part of the work.  For example, Corresponding Source
// includes interface definition files associated with source files for
// the work, and the source code for shared libraries and dynamically
// linked subprograms that the work is specifically designed to require,
// such as by intimate data communication or control flow between those
// subprograms and other parts of the work.
//
//   The Corresponding Source need not include anything that users
// can regenerate automatically from other parts of the Corresponding
// Source.
//
//   The Corresponding Source for a work in source code form is that
// same work.
//
//   2. Basic Permissions.
//
//   All rights granted under this License are granted for the term of
// copyright on the Program, and are irrevocable provided the stated
// conditions are met.  This License explicitly affirms your unlimited
// permission to run the unmodified Program.  The output from running a
// covered work is covered by this License only if the output, given its
// content, constitutes a covered work.  This License acknowledges your
// rights of fair use or other equivalent, as provided by copyright law.
//
//   You may make, run and propagate covered works that you do not
// convey, without conditions so long as your license otherwise remains
// in force.  You may convey covered works to others for the sole purpose
// of having them make modifications exclusively for you, or provide you
// with facilities for running those works, provided that you comply with
// the terms of this License in conveying all material for which you do
// not control copyright.  Those thus making or running the covered works
// for you must do so exclusively on your behalf, under your direction
// and control, on terms that prohibit them from making any copies of
// your copyrighted material outside their relationship with you.
//
//   Conveying under any other circumstances is permitted solely under
// the conditions stated below.  Sublicensing is not allowed; section 10
// makes it unnecessary.
//
//   3. Protecting Users' Legal Rights From Anti-Circumvention Law.
//
//   No covered work shall be deemed part of an effective technological
// measure under any applicable law fulfilling obligations under article
// 11 of the WIPO copyright treaty adopted on 20 December 1996, or
// similar laws prohibiting or restricting circumvention of such
// measures.
//
//   When you convey a covered work, you waive any legal power to forbid
// circumvention of technological measures to the extent such circumvention
// is effected by exercising rights under this License with respect to
// the covered work, and you disclaim any intention to limit operation or
// modification of the work as a means of enforcing, against the work's
// users, your or third parties' legal rights to forbid circumvention of
// technological measures.
//
//   4. Conveying Verbatim Copies.
//
//   You may convey verbatim copies of the Program's source code as you
// receive it, in any medium, provided that you conspicuously and
// appropriately publish on each copy an appropriate copyright notice;
// keep intact all notices stating that this License and any
// non-permissive terms added in accord with section 7 apply to the code;
// keep intact all notices of the absence of any warranty; and give all
// recipients a copy of this License along with the Program.
//
//   You may charge any price or no price for each copy that you convey,
// and you may offer support or warranty protection for a fee.
//
//   5. Conveying Modified Source Versions.
//
//   You may convey a work based on the Program, or the modifications to
// produce it from the Program, in the form of source code under the
// terms of section 4, provided that you also meet all of these conditions:
//
//     a) The work must carry prominent notices stating that you modified
//     it, and giving a relevant date.
//
//     b) The work must carry prominent notices stating that it is
//     released under this License and any conditions added under section
//     7.  This requirement modifies the requirement in section 4 to
//     "keep intact all notices".
//
//     c) You must license the entire work, as a whole, under this
//     License to anyone who comes into possession of a copy.  This
//     License will therefore apply, along with any applicable section 7
//     additional terms, to the whole of the work, and all its parts,
//     regardless of how they are packaged.  This License gives no
//     permission to license the work in any other way, but it does not
//     invalidate such permission if you have separately received it.
//
//     d) If the work has interactive user interfaces, each must display
//     Appropriate Legal Notices; however, if the Program has interactive
//     interfaces that do not display Appropriate Legal Notices, your
//     work need not make them do so.
//
//   A compilation of a covered work with other separate and independent
// works, which are not by their nature extensions of the covered work,
// and which are not combined with it such as to form a larger program,
// in or on a volume of a storage or distribution medium, is called an
// "aggregate" if the compilation and its resulting copyright are not
// used to limit the access or legal rights of the compilation's users
// beyond what the individual works permit.  Inclusion of a covered work
// in an aggregate does not cause this License to apply to the other
// parts of the aggregate.
//
//   6. Conveying Non-Source Forms.
//
//   You may convey a covered work in object code form under the terms
// of sections 4 and 5, provided that you also convey the
// machine-readable Corresponding Source under the terms of this License,
// in one of these ways:
//
//     a) Convey the object code in, or embodied in, a physical product
//     (including a physical distribution medium), accompanied by the
//     Corresponding Source fixed on a durable physical medium
//     customarily used for software interchange.
//
//     b) Convey the object code in, or embodied in, a physical product
//     (including a physical distribution medium), accompanied by a
//     written offer, valid for at least three years and valid for as
//     long as you offer spare parts or customer support for that product
//     model, to give anyone who possesses the object code either (1) a
//     copy of the Corresponding Source for all the software in the
//     product that is covered by this License, on a durable physical
//     medium customarily used for software interchange, for a price no
//     more than your reasonable cost of physically performing this
//     conveying of source, or (2) access to copy the
//     Corresponding Source from a network server at no charge.
//
//     c) Convey individual copies of the object code with a copy of the
//     written offer to provide the Corresponding Source.  This
//     alternative is allowed only occasionally and noncommercially, and
//     only if you received the object code with such an offer, in accord
//     with subsection 6b.
//
//     d) Convey the object code by offering access from a designated
//     place (gratis or for a charge), and offer equivalent access to the
//     Corresponding Source in the same way through the same place at no
//     further charge.  You need not require recipients to copy the
//     Corresponding Source along with the object code.  If the place to
//     copy the object code is a network server, the Corresponding Source
//     may be on a different server (operated by you or a third party)
//     that supports equivalent copying facilities, provided you maintain
//     clear directions next to the object code saying where to find the
//     Corresponding Source.  Regardless of what server hosts the
//     Corresponding Source, you remain obligated to ensure that it is
//     available for as long as needed to satisfy these requirements.
//
//     e) Convey the object code using peer-to-peer transmission, provided
//     you inform other peers where the object code and Corresponding
//     Source of the work are being offered to the general public at no
//     charge under subsection 6d.
//
//   A separable portion of the object code, whose source code is excluded
// from the Corresponding Source as a System Library, need not be
// included in conveying the object code work.
//
//   A "User Product" is either (1) a "consumer product", which means any
// tangible personal property which is normally used for personal, family,
// or household purposes, or (2) anything designed or sold for incorporation
// into a dwelling.  In determining whether a product is a consumer product,
// doubtful cases shall be resolved in favor of coverage.  For a particular
// product received by a particular user, "normally used" refers to a
// typical or common use of that class of product, regardless of the status
// of the particular user or of the way in which the particular user
// actually uses, or expects or is expected to use, the product.  A product
// is a consumer product regardless of whether the product has substantial
// commercial, industrial or non-consumer uses, unless such uses represent
// the only significant mode of use of the product.
//
//   "Installation Information" for a User Product means any methods,
// procedures, authorization keys, or other information required to install
// and execute modified versions of a covered work in that User Product from
// a modified version of its Corresponding Source.  The information must
// suffice to ensure that the continued functioning of the modified object
// code is in no case prevented or interfered with solely because
// modification has been made.
//
//   If you convey an object code work under this section in, or with, or
// specifically for use in, a User Product, and the conveying occurs as
// part of a transaction in which the right of possession and use of the
// User Product is transferred to the recipient in perpetuity or for a
// fixed term (regardless of how the transaction is characterized), the
// Corresponding Source conveyed under this section must be accompanied
// by the Installation Information.  But this requirement does not apply
// if neither you nor any third party retains the ability to install
// modified object code on the User Product (for example, the work has
// been installed in ROM).
//
//   The requirement to provide Installation Information does not include a
// requirement to continue to provide support service, warranty, or updates
// for a work that has been modified or installed by the recipient, or for
// the User Product in which it has been modified or installed.  Access to a
// network may be denied when the modification itself materially and
// adversely affects the operation of the network or violates the rules and
// protocols for communication across the network.
//
//   Corresponding Source conveyed, and Installation Information provided,
// in accord with this section must be in a format that is publicly
// documented (and with an implementation available to the public in
// source code form), and must require no special password or key for
// unpacking, reading or copying.
//
//   7. Additional Terms.
//
//   "Additional permissions" are terms that supplement the terms of this
// License by making exceptions from one or more of its conditions.
// Additional permissions that are applicable to the entire Program shall
// be treated as though they were included in this License, to the extent
// that they are valid under applicable law.  If additional permissions
// apply only to part of the Program, that part may be used separately
// under those permissions, but the entire Program remains governed by
// this License without regard to the additional permissions.
//
//   When you convey a copy of a covered work, you may at your option
// remove any additional permissions from that copy, or from any part of
// it.  (Additional permissions may be written to require their own
// removal in certain cases when you modify the work.)  You may place
// additional permissions on material, added by you to a covered work,
// for which you have or can give appropriate copyright permission.
//
//   Notwithstanding any other provision of this License, for material you
// add to a covered work, you may (if authorized by the copyright holders of
// that material) supplement the terms of this License with terms:
//
//     a) Disclaiming warranty or limiting liability differently from the
//     terms of sections 15 and 16 of this License; or
//
//     b) Requiring preservation of specified reasonable legal notices or
//     author attributions in that material or in the Appropriate Legal
//     Notices displayed by works containing it; or
//
//     c) Prohibiting misrepresentation of the origin of that material, or
//     requiring that modified versions of such material be marked in
//     reasonable ways as different from the original version; or
//
//     d) Limiting the use for publicity purposes of names of licensors or
//     authors of the material; or
//
//     e) Declining to grant rights under trademark law for use of some
//     trade names, trademarks, or service marks; or
//
//     f) Requiring indemnification of licensors and authors of that
//     material by anyone who conveys the material (or modified versions of
//     it) with contractual assumptions of liability to the recipient, for
//     any liability that these contractual assumptions directly impose on
//     those licensors and authors.
//
//   All other non-permissive additional terms are considered "further
// restrictions" within the meaning of section 10.  If the Program as you
// received it, or any part of it, contains a notice stating that it is
// governed by this License along with a term that is a further
// restriction, you may remove that term.  If a license document contains
// a further restriction but permits relicensing or conveying under this
// License, you may add to a covered work material governed by the terms
// of that license document, provided that the further restriction does
// not survive such relicensing or conveying.
//
//   If you add terms to a covered work in accord with this section, you
// must place, in the relevant source files, a statement of the
// additional terms that apply to those files, or a notice indicating
// where to find the applicable terms.
//
//   Additional terms, permissive or non-permissive, may be stated in the
// form of a separately written license, or stated as exceptions;
// the above requirements apply either way.
//
//   8. Termination.
//
//   You may not propagate or modify a covered work except as expressly
// provided under this License.  Any attempt otherwise to propagate or
// modify it is void, and will automatically terminate your rights under
// this License (including any patent licenses granted under the third
// paragraph of section 11).
//
//   However, if you cease all violation of this License, then your
// license from a particular copyright holder is reinstated (a)
// provisionally, unless and until the copyright holder explicitly and
// finally terminates your license, and (b) permanently, if the copyright
// holder fails to notify you of the violation by some reasonable means
// prior to 60 days after the cessation.
//
//   Moreover, your license from a particular copyright holder is
// reinstated permanently if the copyright holder notifies you of the
// violation by some reasonable means, this is the first time you have
// received notice of violation of this License (for any work) from that
// copyright holder, and you cure the violation prior to 30 days after
// your receipt of the notice.
//
//   Termination of your rights under this section does not terminate the
// licenses of parties who have received copies or rights from you under
// this License.  If your rights have been terminated and not permanently
// reinstated, you do not qualify to receive new licenses for the same
// material under section 10.
//
//   9. Acceptance Not Required for Having Copies.
//
//   You are not required to accept this License in order to receive or
// run a copy of the Program.  Ancillary propagation of a covered work
// occurring solely as a consequence of using peer-to-peer transmission
// to receive a copy likewise does not require acceptance.  However,
// nothing other than this License grants you permission to propagate or
// modify any covered work.  These actions infringe copyright if you do
// not accept this License.  Therefore, by modifying or propagating a
// covered work, you indicate your acceptance of this License to do so.
//
//   10. Automatic Licensing of Downstream Recipients.
//
//   Each time you convey a covered work, the recipient automatically
// receives a license from the original licensors, to run, modify and
// propagate that work, subject to this License.  You are not responsible
// for enforcing compliance by third parties with this License.
//
//   An "entity transaction" is a transaction transferring control of an
// organization, or substantially all assets of one, or subdividing an
// organization, or merging organizations.  If propagation of a covered
// work results from an entity transaction, each party to that
// transaction who receives a copy of the work also receives whatever
// licenses to the work the party's predecessor in interest had or could
// give under the previous paragraph, plus a right to possession of the
// Corresponding Source of the work from the predecessor in interest, if
// the predecessor has it or can get it with reasonable efforts.
//
//   You may not impose any further restrictions on the exercise of the
// rights granted or affirmed under this License.  For example, you may
// not impose a license fee, royalty, or other charge for exercise of
// rights granted under this License, and you may not initiate litigation
// (including a cross-claim or counterclaim in a lawsuit) alleging that
// any patent claim is infringed by making, using, selling, offering for
// sale, or importing the Program or any portion of it.
//
//   11. Patents.
//
//   A "contributor" is a copyright holder who authorizes use under this
// License of the Program or a work on which the Program is based.  The
// work thus licensed is called the contributor's "contributor version".
//
//   A contributor's "essential patent claims" are all patent claims
// owned or controlled by the contributor, whether already acquired or
// hereafter acquired, that would be infringed by some manner, permitted
// by this License, of making, using, or selling its contributor version,
// but do not include claims that would be infringed only as a
// consequence of further modification of the contributor version.  For
// purposes of this definition, "control" includes the right to grant
// patent sublicenses in a manner consistent with the requirements of
// this License.
//
//   Each contributor grants you a non-exclusive, worldwide, royalty-free
// patent license under the contributor's essential patent claims, to
// make, use, sell, offer for sale, import and otherwise run, modify and
// propagate the contents of its contributor version.
//
//   In the following three paragraphs, a "patent license" is any express
// agreement or commitment, however denominated, not to enforce a patent
// (such as an express permission to practice a patent or covenant not to
// sue for patent infringement).  To "grant" such a patent license to a
// party means to make such an agreement or commitment not to enforce a
// patent against the party.
//
//   If you convey a covered work, knowingly relying on a patent license,
// and the Corresponding Source of the work is not available for anyone
// to copy, free of charge and under the terms of this License, through a
// publicly available network server or other readily accessible means,
// then you must either (1) cause the Corresponding Source to be so
// available, or (2) arrange to deprive yourself of the benefit of the
// patent license for this particular work, or (3) arrange, in a manner
// consistent with the requirements of this License, to extend the patent
// license to downstream recipients.  "Knowingly relying" means you have
// actual knowledge that, but for the patent license, your conveying the
// covered work in a country, or your recipient's use of the covered work
// in a country, would infringe one or more identifiable patents in that
// country that you have reason to believe are valid.
//
//   If, pursuant to or in connection with a single transaction or
// arrangement, you convey, or propagate by procuring conveyance of, a
// covered work, and grant a patent license to some of the parties
// receiving the covered work authorizing them to use, propagate, modify
// or convey a specific copy of the covered work, then the patent license
// you grant is automatically extended to all recipients of the covered
// work and works based on it.
//
//   A patent license is "discriminatory" if it does not include within
// the scope of its coverage, prohibits the exercise of, or is
// conditioned on the non-exercise of one or more of the rights that are
// specifically granted under this License.  You may not convey a covered
// work if you are a party to an arrangement with a third party that is
// in the business of distributing software, under which you make payment
// to the third party based on the extent of your activity of conveying
// the work, and under which the third party grants, to any of the
// parties who would receive the covered work from you, a discriminatory
// patent license (a) in connection with copies of the covered work
// conveyed by you (or copies made from those copies), or (b) primarily
// for and in connection with specific products or compilations that
// contain the covered work, unless you entered into that arrangement,
// or that patent license was granted, prior to 28 March 2007.
//
//   Nothing in this License shall be construed as excluding or limiting
// any implied license or other defenses to infringement that may
// otherwise be available to you under applicable patent law.
//
//   12. No Surrender of Others' Freedom.
//
//   If conditions are imposed on you (whether by court order, agreement or
// otherwise) that contradict the conditions of this License, they do not
// excuse you from the conditions of this License.  If you cannot convey a
// covered work so as to satisfy simultaneously your obligations under this
// License and any other pertinent obligations, then as a consequence you may
// not convey it at all.  For example, if you agree to terms that obligate you
// to collect a royalty for further conveying from those to whom you convey
// the Program, the only way you could satisfy both those terms and this
// License would be to refrain entirely from conveying the Program.
//
//   13. Use with the GNU Affero General Public License.
//
//   Notwithstanding any other provision of this License, you have
// permission to link or combine any covered work with a work licensed
// under version 3 of the GNU Affero General Public License into a single
// combined work, and to convey the resulting work.  The terms of this
// License will continue to apply to the part which is the covered work,
// but the special requirements of the GNU Affero General Public License,
// section 13, concerning interaction through a network will apply to the
// combination as such.
//
//   14. Revised Versions of this License.
//
//   The Free Software Foundation may publish revised and/or new versions of
// the GNU General Public License from time to time.  Such new versions will
// be similar in spirit to the present version, but may differ in detail to
// address new problems or concerns.
//
//   Each version is given a distinguishing version number.  If the
// Program specifies that a certain numbered version of the GNU General
// Public License "or any later version" applies to it, you have the
// option of following the terms and conditions either of that numbered
// version or of any later version published by the Free Software
// Foundation.  If the Program does not specify a version number of the
// GNU General Public License, you may choose any version ever published
// by the Free Software Foundation.
//
//   If the Program specifies that a proxy can decide which future
// versions of the GNU General Public License can be used, that proxy's
// public statement of acceptance of a version permanently authorizes you
// to choose that version for the Program.
//
//   Later license versions may give you additional or different
// permissions.  However, no additional obligations are imposed on any
// author or copyright holder as a result of your choosing to follow a
// later version.
//
//   15. Disclaimer of Warranty.
//
//   THERE IS NO WARRANTY FOR THE PROGRAM, TO THE EXTENT PERMITTED BY
// APPLICABLE LAW.  EXCEPT WHEN OTHERWISE STATED IN WRITING THE COPYRIGHT
// HOLDERS AND/OR OTHER PARTIES PROVIDE THE PROGRAM "AS IS" WITHOUT WARRANTY
// OF ANY KIND, EITHER EXPRESSED OR IMPLIED, INCLUDING, BUT NOT LIMITED TO,
// THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR
// PURPOSE.  THE ENTIRE RISK AS TO THE QUALITY AND PERFORMANCE OF THE PROGRAM
// IS WITH YOU.  SHOULD THE PROGRAM PROVE DEFECTIVE, YOU ASSUME THE COST OF
// ALL NECESSARY SERVICING, REPAIR OR CORRECTION.
//
//   16. Limitation of Liability.
//
//   IN NO EVENT UNLESS REQUIRED BY APPLICABLE LAW OR AGREED TO IN WRITING
// WILL ANY COPYRIGHT HOLDER, OR ANY OTHER PARTY WHO MODIFIES AND/OR CONVEYS
// THE PROGRAM AS PERMITTED ABOVE, BE LIABLE TO YOU FOR DAMAGES, INCLUDING ANY
// GENERAL, SPECIAL, INCIDENTAL OR CONSEQUENTIAL DAMAGES ARISING OUT OF THE
// USE OR INABILITY TO USE THE PROGRAM (INCLUDING BUT NOT LIMITED TO LOSS OF
// DATA OR DATA BEING RENDERED INACCURATE OR LOSSES SUSTAINED BY YOU OR THIRD
// PARTIES OR A FAILURE OF THE PROGRAM TO OPERATE WITH ANY OTHER PROGRAMS),
// EVEN IF SUCH HOLDER OR OTHER PARTY HAS BEEN ADVISED OF THE POSSIBILITY OF
// SUCH DAMAGES.
//
//   17. Interpretation of Sections 15 and 16.
//
//   If the disclaimer of warranty and limitation of liability provided
// above cannot be given local legal effect according to their terms,
// reviewing courts shall apply local law that most closely approximates
// an absolute waiver of all civil liability in connection with the
// Program, unless a warranty or assumption of liability accompanies a
// copy of the Program in return for a fee.
//
//                      END OF TERMS AND CONDITIONS
//
//             How to Apply These Terms to Your New Programs
//
//   If you develop a new program, and you want it to be of the greatest
// possible use to the public, the best way to achieve this is to make it
// free software which everyone can redistribute and change under these terms.
//
//   To do so, attach the following notices to the program.  It is safest
// to attach them to the start of each source file to most effectively
// state the exclusion of warranty; and each file should have at least
// the "copyright" line and a pointer to where the full notice is found.
//
//     <one line to give the program's name and a brief idea of what it does.>
//     Copyright (C) <year>  <name of author>
//
//     This program is free software: you can redistribute it and/or modify
//     it under the terms of the GNU General Public License as published by
//     the Free Software Foundation, either version 3 of the License, or
//     (at your option) any later version.
//
//     This program is distributed in the hope that it will be useful,
//     but WITHOUT ANY WARRANTY; without even the implied warranty of
//     MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
//     GNU General Public License for more details.
//
//     You should have received a copy of the GNU General Public License
//     along with this program.  If not, see <http://www.gnu.org/licenses/>.
//
// Also add information on how to contact you by electronic and paper mail.
//
//   If the program does terminal interaction, make it output a short
// notice like this when it starts in an interactive mode:
//
//     <program>  Copyright (C) <year>  <name of author>
//     This program comes with ABSOLUTELY NO WARRANTY; for details type `show w'.
//     This is free software, and you are welcome to redistribute it
//     under certain conditions; type `show c' for details.
//
// The hypothetical commands `show w' and `show c' should show the appropriate
// parts of the General Public License.  Of course, your program's commands
// might be different; for a GUI interface, you would use an "about box".
//
//   You should also get your employer (if you work as a programmer) or school,
// if any, to sign a "copyright disclaimer" for the program, if necessary.
// For more information on this, and how to apply and follow the GNU GPL, see
// <http://www.gnu.org/licenses/>.
//
//   The GNU General Public License does not permit incorporating your program
// into proprietary programs.  If your program is a subroutine library, you
// may consider it more useful to permit linking proprietary applications with
// the library.  If this is what you want to do, use the GNU Lesser General
// Public License instead of this License.  But first, please read
// <http://www.gnu.org/philosophy/why-not-lgpl.html>.
//
// Reproducible browser worker core, Node.js 22. In a clean directory, copy the
// two sources between the corresponding BEGIN/END markers, stripping leading
// "// " (or "//" for empty lines). Set up and build with the commands below.
// Keep this license and source header when redistributing the worker.
//
// npm init -y
// npm install --ignore-scripts --no-audit --no-fund --save-exact onnxruntime-web@1.21.0 espeak-phonemizer@0.2.0 kokoro-q8-shards@1.0.0 esbuild@0.28.2
// npm pack --ignore-scripts kokoro-js@1.2.1
// tar xzf kokoro-js-1.2.1.tgz
// node rebuild.mjs
//
// BEGIN worker.js
// // SPDX-License-Identifier: GPL-3.0-only
// // Dedicated, standalone browser worker. No prompts, text or generated speech leave the device.
// import * as ort from './ort.mjs'
// import {initialize,setVoice,getPhonemes} from 'espeak-phonemizer'
// import {files,style,vocab} from './assets.js'
//
// const opts={executionProviders:['wasm'],graphOptimizationLevel:'all',enableMemPattern:true,enableCpuMemArena:true,enableProfiling:false}
// const voice=new Float32Array(Uint8Array.from(atob(style),c=>c.charCodeAt(0)).buffer)
// const total=files.reduce((sum,f)=>sum+f.len,0)
// const cacheName='maria-neural-pt-v1'
// const cacheKey=f=>new URL('./weights/'+f.sha,location.href).href
// const fail=code=>{throw Object.assign(new Error(),{reason:code})}
// const frame=600, rate=24000
// let session
//
// // The graph is fixed by ten independent SHA-256 checks on downloaded and cached data.
// // Expose its existing duration vector as an additional int64 graph output for lip sync.
// // GraphProto.output (field 12) is appended ahead of the trailing opset list. No weights
// // or operators are changed; the length prefix for the graph grows by 46 bytes.
// function includeTimings(model){
//   const at=92360917+29
//   const output=Uint8Array.from('622c0a182f656e636f6465722f4761746865725f6f75747075745f3012100a0e0807120a0a0812066c656e677468'.match(/../g),v=>parseInt(v,16))
//   model.copyWithin(at+output.length,at,92361116)
//   model.set(output,at)
//   model.set([0x83,0xa2,0x85,0x2c],25)
//   return model
// }
// async function cacheStore(){
//   try{return await caches.open(cacheName)} catch {fail('storage')}
// }
// async function verified(file,bytes){
//   if(bytes.byteLength!==file.len)return false
//   const hash=await crypto.subtle.digest('SHA-256',bytes)
//   return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')===file.sha
// }
// async function dataFile(cache,file,offline,tick){
//   const key=cacheKey(file)
//   let response
//   try {response=await cache.match(key)} catch {fail('storage')}
//   if(response){
//     const bytes=await response.arrayBuffer()
//     if(await verified(file,bytes)){
//       tick(file.len)
//       return new Uint8Array(bytes)
//     }
//     await cache.delete(key).catch(()=>{})
//     if(offline)fail('integrity')
//   }
//   if(offline) fail('missing')
//   let reason='network'
//   for(const base of ['https://cdn.jsdelivr.net/npm/','https://unpkg.com/']){
//     const abort=new AbortController()
//     let timer
//     const reset=()=>{
//       clearTimeout(timer)
//       timer=setTimeout(()=>abort.abort(),35000)
//     }
//     reset()
//     let value
//     try {
//       const r=await fetch(base+file.url,{mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:abort.signal})
//       if(!r.ok||!r.body)continue
//       const input=r.body.getReader(),out=new Uint8Array(file.len)
//       let n=0
//       while(true){
//         const part=await input.read()
//         if(part.done)break
//         reset()
//         if(part.value.length>out.length-n){abort.abort();reason='integrity';break}
//         out.set(part.value,n)
//         tick(n+=part.value.length)
//       }
//       if(n!==file.len||abort.signal.aborted||!await verified(file,out)){
//         reason='integrity'
//         continue
//       }
//       value=out
//     } catch {continue}
//     finally {clearTimeout(timer)}
//     try {await cache.put(key,new Response(value, {headers:{'Content-Type':'application/octet-stream'}}))}
//     catch {fail('storage')}
//     return value
//   }
//   fail(reason)
// }
// async function load(id,offline){
//   if(!globalThis.crypto?.subtle||!globalThis.WebAssembly||!globalThis.BigInt64Array)fail('unsupported')
//   const cache=await cacheStore()
//   let previous=-1,position=0
//   const read=async n=>{
//     const file=files[n]
//     const bytes=await dataFile(cache,file,offline,x=>{
//       const progress=Math.floor((position+x)*99/total)
//       if(!offline&&progress>previous){
//         previous=progress
//         postMessage({id,phase:'download',progress:progress/100})
//       }
//     })
//     position+=file.len
//     return bytes
//   }
//   ort.env.wasm.numThreads=1
//   ort.env.wasm.proxy=false
//   ort.env.logLevel='error'
//   ort.env.wasm.wasmBinary=await read(0)
//   await initialize({wasm:new Blob([await read(1)],{type:'application/wasm'}),manifest:new Blob([await read(2)]),data:new Blob([await read(3)])})
//   await setVoice('pt-br')
//   const model=new Uint8Array(92361116+46)
//   let p=0
//   for(let i=4;i<10;i++){
//     const chunk=await read(i)
//     model.set(chunk,p)
//     p+=chunk.length
//   }
//   session=await ort.InferenceSession.create(includeTimings(model),opts)
//   ort.env.wasm.wasmBinary=undefined
//   if(!offline)postMessage({id,phase:'download',progress:1})
// }
//
// function normalize(text){
//   return text.normalize('NFC')
//     .replace(/[\n\r]+/g,', ').replace(/[\x00-\x1f\x7f\[\]<>*_]+/g,' ')
//     .replace(/([.?!,;:])\s*,/g,'$1').replace(/^,\s*/,'')
//     .replace(/\bmauricio\b/gi,'Maurício')
//     .replace(/\bMaria 7 Saias\b/gi,'Maria Sete Saias')
//     .replace(/\b([01]?\d|2[0-3])(?:h([0-5]\d)?|:([0-5]\d))\b/gi,(_,h,m,t)=>{
//       const hour=Number(h),minute=Number(m||t||0)
//       const name=['meia-noite','uma hora','duas horas'][hour]||(hour===12?'meio-dia':hour+' horas')
//       return name+(minute===30 && hour>0 && hour!==12?' e meia':minute?' e '+minute+(minute===1?' minuto':' minutos'):'')
//     }).replace(/\s+/g,' ').trim()
// }
// // Match the pronunciation of the introduction. Preserve final vowels at
// // word boundaries when the first-pass grapheme converter elides them.
// const diction={
//   'ˈeu':'ew',sow:'sˈow','sˈaiɐs':'sˈajɐs','sˈaiɐz':'sˈajɐz',suɐ:'sˈuɐ',suɐz:'sˈuɐz',
//   'pɔsu':'pˈɔsu','pɔsw':'pˈɔsu','tʃj':'tʃi',mj:'mi',sj:'si','oɾɡɐnizˈaɾ':'oɾɡanizˈaɾ',
//   seu:'sew',seus:'sews',seuz:'sewz',meu:'mew',meus:'mews',meuz:'mewz',ein:'ẽj',eim:'ẽj',
//   'ˈautɐ':'ˈawtɐ','ˈautu':'ˈawtu','nɐ̃ũ':'nˈɐ̃w',tein:'tˈẽj','bˈeim':'bˈẽj','paɾɐ':'pɐɾɐ',
//   'ˈoitu':'ˈojtu','ˈoitw':'ˈojtu','nˈoitʃi':'nˈojtʃi','ʒemˈejw':'ʒi mˈejw',
//   'ˈoʒj':'ˈoʒi','lẽmbɾˈetʃj':'lẽmbɾˈetʃi','aːz':'az','aːs':'as',
//   'ouvˈĩdu':'owvˈĩdu','sˈauvu':'sˈawvu','sauvˈaɾ':'sawvˈaɾ','tˈɔkj':'tˈɔki',
//   'xesebˈeɾ':'hesebˈeɾ','adʒisiˈonj':'adʒisjˈoni','au':'aw','auɡˈumɐ':'awɡˈumɐ','kˈoizɐ':'kˈojzɐ',
//   'bˈõn':'bˈõ','temus':'tˈemus','esi':'ˈesi','ou':'ow','pasˈou':'pasˈow','dˈevw':'dˈevu',
//   'mˈeiɐ':'mˈejɐ','lˈɛvj':'lˈɛvi','lˈivɾw':'lˈivɾu','sˈabɐdw':'sˈabɐdu',
//   'kõnfˈiɾmj':'kõfˈiɾmi','kõfˈiɾmj':'kõfˈiɾmi','pɾimˈeiɾɐ':'pɾimˈejɾɐ',
//   'pɾimˈeiɾu':'pɾimˈejɾu','konˈɛktʃj':'konˈɛktʃi','kwɐ̃du':'kwˈɐ̃du',
//   'pɾˈɔsimw':'pɾˈɔsimu','esta':'estˈa','ɐmɐ̃ɲˈɐ̃':'amɐ̃ɲˈɐ̃'
// }
// function pronunciation(phonemes){
//   const words=phonemes.replace(/\([a-z-]+\)/gi,'').replace(/mˌaʊɾˈisjʊ/g,'mawɾˈisju')
//     .replace(/ʊ/g,'u').replace(/ɪ/g,'i').replace(/[ʲˌ]/g,'')
//     .replace(/([ɐeiou])̃[nŋ](?=[tdkgɡʃʒszfv])/gu,'$1̃')
//     .replace(/kõmpɾom/g,'kõpɾom').replace(/aʒei(ns|nz)/g,(_,p)=>'aʒẽj'+p[1])
//     .split(/\s+/).map(w=>Object.hasOwn(diction,w)?diction[w]:w).join(' ')
//   return Array.from(words,c=>Object.hasOwn(vocab,c)?c:'').join('').trim()
// }
// function lines(text){
//   const pieces=[]
//   for(const {phonemes,terminator} of getPhonemes(normalize(text))){
//     const ipa=pronunciation(phonemes)
//     if(ipa)pieces.push(ipa+(/^[.,?!:;]$/.test(terminator)?terminator:''))
//   }
//   // Prefer breathing at a sentence or clause boundary over breaking a word.
//   // Limit each forward pass independently of the voice vector and of how
//   // long the full response is, keeping memory predictable on mobile.
//   const parts=[]
//   let tail=pieces.join(' ')
//   const cap=108
//   while(tail.length>cap){
//     const target=parts.length?cap:76
//     const leading=tail.slice(0,target+1)
//     let cut=0
//     for(const pattern of [/[.!?] /g,/[,;:] /g,/ /g]){
//       const matches=Array.from(leading.matchAll(pattern))
//       const pos=matches.at(-1)?.index
//       if(pos>=25 && pos<target && tail.length-pos>10){cut=pos+1;break}
//     }
//     if(!cut)cut=tail.lastIndexOf(' ',Math.min(cap,tail.length-10))
//     if(cut<=0)cut=cap
//     parts.push(tail.slice(0,cut).trim())
//     tail=tail.slice(cut).trim()
//   }
//   if(tail)parts.push(tail)
//   if(!parts.length||parts.length>150)fail('text')
//   return parts
// }
// const shapes={}
// for(const [v,chars] of Object.entries({a:'aɑæɐ',e:'eɛə',i:'ijyɪ',o:'oɔ',u:'uwʊ',m:'mpb',f:'fv',s:'sz',x:'ʃʒ',t:'tdnlɲʎ',k:'kɡgŋ',r:'rɾxʁh'}))
//   for(const ch of chars)shapes[ch]=v
//
// // Match the introduction after MP3 encoding. K weighting at 24 kHz,
// // 400 ms windows with 75% overlap. A single gain per segment preserves
// // the dynamics of each sentence. Very short answers use one padded window.
// function normalizeGain(samples){
//   const weighted=new Float32Array(samples)
//   function filter(b0,b1,b2,a1,a2){
//     let x1=0,x2=0,y1=0,y2=0
//     for(let i=0;i<weighted.length;i++){
//       const x=weighted[i],y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2
//       weighted[i]=y
//       x2=x1;x1=x;y2=y1;y1=y
//     }
//   }
//   const k=Math.tan(Math.PI*1681.97445/rate),q=.70717524,d=1+k/q+k*k
//   const h=10**(3.99984/20),b=h**.49966677
//   filter((h+b*k/q+k*k)/d,2*(k*k-h)/d,(h-b*k/q+k*k)/d,2*(k*k-1)/d,(1-k/q+k*k)/d)
//   const r=Math.tan(Math.PI*38.13547/rate),w=r/.50032704,d2=1+w+r*r
//   filter(1,-2,1,2*(r*r-1)/d2,(1-w+r*r)/d2)
//   const blocks=[],stride=rate/10
//   for(let at=0;!at || at+stride*4<=weighted.length;at+=stride){
//     let e=0
//     for(let i=at;i<Math.min(at+stride*4,weighted.length);i++)e+=weighted[i]**2
//     if(e>1.17e-7*stride*4)blocks.push(e/(stride*4))
//   }
//   if(!blocks.length)fail('synthesis')
//   const mean=v=>v.reduce((a,b)=>a+b)/v.length
//   const threshold=mean(blocks)*.1
//   const gain=Math.sqrt(10**((-17.65+.691)/10)/mean(blocks.filter(v=>v>=threshold)))
//   return Math.min(5,gain)
// }
// function level(pcm){
//   const gain=normalizeGain(pcm)
//   // 4 ms of look-ahead and 65 ms release. No continuous waveshaping.
//   const limit=new Float32Array(pcm.length)
//   let current=1
//   for(let i=pcm.length-1;i>=0;i--){
//     current=Math.min(1,current+1/96,.818/Math.abs(pcm[i]*gain))
//     limit[i]=current
//   }
//   const audio=new Int16Array(pcm.length)
//   current=1
//   for(let i=0;i<audio.length;i++){
//     current=Math.min(limit[i],current+1/1560)
//     const edge=Math.min(1,i/120,(audio.length-1-i)/120)
//     audio[i]=Math.round(32767*pcm[i]*gain*current*edge)
//   }
//   return audio
// }
// // Top up only existing silences at punctuation. Extend speech timing and
// // visemes by the same number of 25 ms frames, including chunk boundaries.
// function addPauses(samples,symbols,levels,marks,rms,begin,end,more,ipa){
//   const quiet=Math.max(...rms)*.01
//   const gaps=new Map()
//   for(const [at,size] of marks){
//     let near=-1
//     for(let i=0;i<=6 && near<0;i++){
//       for(const j of [at-i,at+i]) if(j>begin && j<end && rms[j]<quiet){near=j;break}
//     }
//     if(near<0)continue
//     let a=near,b=near+1
//     while(a>begin && rms[a-1]<quiet)a--
//     while(b<end && rms[b]<quiet)b++
//     if(b>=end || size<=b-a)continue
//     const index=Math.floor((a+b)/2)-begin
//     gaps.set(index,Math.max(gaps.get(index)||0,size-b+a))
//   }
//   if(more && /[.?!]$/.test(ipa))gaps.set(end-begin,5)
//   let lips=symbols
//   for(const [i,n] of Array.from(gaps).sort((a,b)=>b[0]-a[0])){
//     const padded=new Float32Array(samples.length+n*frame)
//     padded.set(samples.subarray(0,i*frame))
//     padded.set(samples.subarray(i*frame),(i+n)*frame)
//     samples=padded
//     levels.splice(i,0,...Array(n).fill(0))
//     lips=lips.slice(0,i)+' '.repeat(n)+lips.slice(i)
//   }
//   return {audio:level(samples),lips,levels}
// }
//
// // Duration entries are in 25 ms units. Keep the lips and WAV on exactly the same clock.
// function pack(pcm,ipa,durations,more){
//   const marks=[]
//   const frames=Math.floor(pcm.length/frame)
//   let symbols=' '.repeat(Number(durations[0]))
//   for(let i=0;i<ipa.length;i++){
//     const c=ipa[i]
//     const symbol=shapes[c]||('ˌˈ'.includes(c)?shapes[ipa[i+1]]:'̃ː'.includes(c)?symbols.at(-1):' ')||' '
//     symbols+=symbol.repeat(Number(durations[i+1]))
//     if(i<ipa.length-1 && /[.?!,;:]/.test(c))marks.push([symbols.length,/[.?!]/.test(c)?10:5])
//   }
//   symbols=symbols.padEnd(frames,' ')
//   const rms=[]
//   for(let offset=0;offset<frames*frame;offset+=frame){
//     let energy=0
//     for(let i=offset;i<offset+frame;i++)energy+=pcm[i]*pcm[i]
//     rms.push(Math.sqrt(energy/frame))
//   }
//   let begin=0,end=frames
//   while(begin<frames && rms[begin]<.003)begin++
//   while(end>begin && rms[end-1]<.003)end--
//   if(begin===end)fail('synthesis')
//   begin=Math.max(0,begin-2)
//   end=Math.min(frames,end+3)
//   const levels=rms.slice(begin,end).map(v=>Math.max(0,Math.min(100,Math.round((Math.log10(Math.max(.001,v))+2.7)*50))))
//   let lips=''
//   for(let i=begin;i<end;i++){
//     // The acoustic decoder trails the duration stream by roughly 55 ms.
//     // Lead vowel articulation slightly, and let silence close the mouth.
//     let s=symbols[i+3]||' '
//     if(s===' ' && rms[i]>.018){
//       for(const d of [2,4,1,5]) if(symbols[i+d] && symbols[i+d]!==' '){s=symbols[i+d];break}
//     }
//     lips+=rms[i]<.003 && s!=='m' && s!=='f'?' ':s
//   }
//   return addPauses(pcm.subarray(begin*frame,end*frame),lips,levels,marks,rms,begin,end,more,ipa)
// }
// function wav(parts,totalSamples){
//   const wave=new ArrayBuffer(44+totalSamples*2)
//   const view=new DataView(wave)
//   for(const [offset,str] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])
//     for(let i=0;i<str.length;i++)view.setUint8(offset+i,str.charCodeAt(i))
//   for(const [offset,n] of [[4,wave.byteLength-8],[16,16],[24,rate],[28,rate*2],[40,wave.byteLength-44]])view.setUint32(offset,n,true)
//   for(const [offset,n] of [[20,1],[22,1],[32,2],[34,16]])view.setUint16(offset,n,true)
//   const data=new Int16Array(wave,44)
//   let cursor=0
//   for(const {audio} of parts){data.set(audio,cursor);cursor+=audio.length}
//   return wave
// }
// async function synthesize(id,text,stream){
//   const sentences=lines(text),parts=[]
//   let length=0
//   for(let i=0;i<sentences.length;i++){
//     postMessage({id,phase:'synthesis',progress:i/sentences.length})
//     const ipa=sentences[i],ids=Array.from(ipa,c=>vocab[c])
//     const more=i<sentences.length-1
//     const result=await session.run({
//       input_ids:new ort.Tensor('int64',BigInt64Array.from([0,...ids,0],BigInt),[1,ids.length+2]),
//       style:new ort.Tensor('float32',voice,[1,256]),
//       speed:new ort.Tensor('float32',Float32Array.of(.96),[1])
//     })
//     let part
//     try {part=pack(result.waveform.data,ipa,result['/encoder/Gather_output_0'].data,more)}
//     finally {for(const value of Object.values(result))value.dispose()}
//     parts.push(part)
//     length+=part.audio.length
//     if(length>rate*660)fail('text')
//     if(stream || !more){
//       const wave=wav(parts,length)
//       const track=[parts.map(p=>p.lips).join(''),parts.flatMap(p=>p.levels)]
//       postMessage(more?{id,wave,track,more:true}:{id,wave,track},[wave])
//       length=0
//       parts.length=0
//     }
//   }
// }
//
// async function serve({id,text,offline,prepare,status,clear,stream}){
//   let fallback='unsupported'
//   try{
//     if(status){
//       const cache=await cacheStore(),keys=new Set((await cache.keys()).map(k=>k.url))
//       postMessage({id,cached:files.every(file=>keys.has(cacheKey(file)))})
//       return
//     }
//     if(clear){
//       await session?.release()
//       session=undefined
//       await caches.delete(cacheName)
//       postMessage({id,cleared:true})
//       return
//     }
//     // A synthesis request by itself never authorizes a download.
//     if(!prepare && (typeof text!=='string'||text.length>4000||!text.trim()))fail('text')
//     if(!session)await load(id,!prepare || offline===true)
//     if(prepare){postMessage({id,ready:true});return}
//     fallback='synthesis'
//     await synthesize(id,text,stream===true)
//   }catch(error){postMessage({id,error:error?.reason||fallback})}
// }
// let queue=Promise.resolve()
// self.onmessage=({data})=>{queue=queue.then(()=>serve(data))}
// END worker.js
//
// BEGIN rebuild.mjs
// import {build} from 'esbuild'
// import {readFileSync as read, writeFileSync as write} from 'node:fs'
// import {createHash} from 'node:crypto'
// import {gzipSync} from 'node:zlib'
// const path='node_modules/onnxruntime-web/dist/'
// const ort=read(path+'ort.wasm.bundle.min.mjs','utf8')
// if(!ort.includes('zt=void 0,Yt='))throw Error('unexpected version')
// write('ort.mjs',"import factory from './factory.mjs'\n"+ort.replace('zt=void 0,Yt=','zt=factory,Yt='))
// const factory=read(path+'ort-wasm-simd-threaded.mjs','utf8')
// write('factory.mjs',factory.slice(0,factory.indexOf('var isPthread =')))
// const asset=(url,p)=>{
//  const bytes=read('node_modules/'+p)
//  return {url,len:bytes.length,sha:createHash('sha256').update(bytes).digest('hex')}
// }
// const espeak='espeak-phonemizer@0.2.0/dist/'
// const files=[
//  asset('onnxruntime-web@1.21.0/dist/ort-wasm-simd-threaded.wasm',path.slice(13)+'ort-wasm-simd-threaded.wasm'),
//  ...['wasm/espeak-ng.wasm','data/manifest.json','data/data.data'].map(n=>asset(espeak+n,'espeak-phonemizer/dist/'+n)),
//  ...Array.from({length:6},(_,i)=>asset('kokoro-q8-shards@1.0.0/kokoro-q8.part'+i+'.bin','kokoro-q8-shards/kokoro-q8.part'+i+'.bin'))
// ]
// const voices=['pf_dora','af_heart'].map(k=>read('package/voices/'+k+'.bin'))
// // Reference row for the 139 phonemes of the introduction. Keep both halves
// // of the voice vector fixed for all response lengths. Match the float32 mix
// // in the original recordings, including the two rounded multiplications.
// const row=139-1
// const style=Buffer.alloc(1024)
// for(let i=0;i<256;i++){
//  const w=Math.fround(i<128?.3:.5)
//  const offset=(row*256+i)*4
//  const a=Math.fround(voices[0].readFloatLE(offset)*Math.fround(1-w))
//  const b=Math.fround(voices[1].readFloatLE(offset)*w)
//  style.writeFloatLE(a+b,i*4)
// }
// const vocab={";":1,":":2,",":3,".":4,"!":5,"?":6,"—":9,"…":10,"\"":11,"(":12,")":13,"“":14,"”":15," ":16,"̃":17,"ʣ":18,"ʥ":19,"ʦ":20,"ʨ":21,"ᵝ":22,"ꭧ":23,"A":24,"I":25,"O":31,"Q":33,"S":35,"T":36,"W":39,"Y":41,"ᵊ":42,"a":43,"b":44,"c":45,"d":46,"e":47,"f":48,"h":50,"i":51,"j":52,"k":53,"l":54,"m":55,"n":56,"o":57,"p":58,"q":59,"r":60,"s":61,"t":62,"u":63,"v":64,"w":65,"x":66,"y":67,"z":68,"ɑ":69,"ɐ":70,"ɒ":71,"æ":72,"β":75,"ɔ":76,"ɕ":77,"ç":78,"ɖ":80,"ð":81,"ʤ":82,"ə":83,"ɚ":85,"ɛ":86,"ɜ":87,"ɟ":90,"ɡ":92,"ɥ":99,"ɨ":101,"ɪ":102,"ʝ":103,"ɯ":110,"ɰ":111,"ŋ":112,"ɳ":113,"ɲ":114,"ɴ":115,"ø":116,"ɸ":118,"θ":119,"œ":120,"ɹ":123,"ɾ":125,"ɻ":126,"ʁ":128,"ɽ":129,"ʂ":130,"ʃ":131,"ʈ":132,"ʧ":133,"ʊ":135,"ʋ":136,"ʌ":138,"ɣ":139,"ɤ":140,"χ":142,"ʎ":143,"ʒ":147,"ʔ":148,"ˈ":156,"ˌ":157,"ː":158,"ʰ":162,"ʲ":164,"↓":169,"→":171,"↗":172,"↘":173,"ᵻ":177}
// write('assets.js','export const files='+JSON.stringify(files)+',style="'+style.toString('base64')+'",vocab='+JSON.stringify(vocab))
// write('files.json',JSON.stringify(files))
// const config={entryPoints:['worker.js'],bundle:true,define:{'import.meta.url':'self.location.href'},minify:true,format:'iife',platform:'browser',charset:'utf8',external:['node:*','module','worker_threads'],target:'es2022',outfile:'neural-worker.js',legalComments:'inline'}
// await build(config)
// const compiled=read('neural-worker.js')
// console.log('sizes',compiled.length,gzipSync(compiled).length,files.reduce((n,f)=>n+f.len,0))
// END rebuild.mjs
(()=>{var Qi=Object.create;var So=Object.defineProperty;var Ji=Object.getOwnPropertyDescriptor;var es=Object.getOwnPropertyNames;var rs=Object.getPrototypeOf,ts=Object.prototype.hasOwnProperty;var Xe=(n=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(n,{get:(o,f)=>(typeof require<"u"?require:o)[f]}):n)(function(n){if(typeof require<"u")return require.apply(this,arguments);throw Error('Dynamic require of "'+n+'" is not supported')});var Ar=(n,o,f)=>()=>{if(f)throw f[0];try{return n&&(o=n(n=0)),o}catch(u){throw f=[u],u}};var ns=(n,o)=>()=>{try{return o||n((o={exports:{}}).exports,o),o.exports}catch(f){throw o=0,f}};var os=(n,o,f,u)=>{if(o&&typeof o=="object"||typeof o=="function")for(let d of es(o))!ts.call(n,d)&&d!==f&&So(n,d,{get:()=>o[d],enumerable:!(u=Ji(o,d))||u.enumerable});return n};var Vt=(n,o,f)=>(f=n!=null?Qi(rs(n)):{},os(o||!n||!n.__esModule?So(f,"default",{value:n,enumerable:!0}):f,n));var as,Oo,Co=Ar(()=>{as=(()=>{var n=self.location.href;return(async function(o={}){var f,u=o,d,v,m=new Promise((r,a)=>{d=r,v=a}),b=typeof window=="object",g=typeof WorkerGlobalScope<"u",A=typeof process=="object"&&typeof process.versions=="object"&&typeof process.versions.node=="string"&&process.type!="renderer",T=g&&self.name?.startsWith("em-pthread");if(A){let{createRequire:r}=await import("module");var O=r(self.location.href),_=O("worker_threads");global.Worker=_.Worker,T=(g=!_.pc)&&_.workerData=="em-pthread"}u.mountExternalData=(r,a)=>{r.startsWith("./")&&(r=r.substring(2)),(u.Zb||(u.Zb=new Map)).set(r,a)},u.unmountExternalData=()=>{delete u.Zb};var P=globalThis.SharedArrayBuffer??new WebAssembly.Memory({initial:0,maximum:0,shared:!0}).buffer.constructor,x=Object.assign({},u),j="./this.program",R=(r,a)=>{throw a},M="",L,Z;if(A){var re=O("fs"),ve=O("path");self.location.href.startsWith("data:")||(M=ve.dirname(O("url").fileURLToPath(self.location.href))+"/"),Z=r=>(r=ce(r)?new URL(r):r,re.readFileSync(r)),L=async r=>(r=ce(r)?new URL(r):r,re.readFileSync(r,void 0)),!u.thisProgram&&1<process.argv.length&&(j=process.argv[1].replace(/\\/g,"/")),process.argv.slice(2),R=(r,a)=>{throw process.exitCode=r,a}}else(b||g)&&(g?M=self.location.href:typeof document<"u"&&document.currentScript&&(M=document.currentScript.src),n&&(M=n),M.startsWith("blob:")?M="":M=M.slice(0,M.replace(/[?#].*/,"").lastIndexOf("/")+1),A||(g&&(Z=r=>{var a=new XMLHttpRequest;return a.open("GET",r,!1),a.responseType="arraybuffer",a.send(null),new Uint8Array(a.response)}),L=async r=>{if(ce(r))return new Promise((c,p)=>{var w=new XMLHttpRequest;w.open("GET",r,!0),w.responseType="arraybuffer",w.onload=()=>{w.status==200||w.status==0&&w.response?c(w.response):p(w.status)},w.onerror=p,w.send(null)});var a=await fetch(r,{credentials:"same-origin"});if(a.ok)return a.arrayBuffer();throw Error(a.status+" : "+a.url)}));var xe=console.log.bind(console),Ce=console.error.bind(console);A&&(xe=(...r)=>re.writeSync(1,r.join(" ")+`
`),Ce=(...r)=>re.writeSync(2,r.join(" ")+`
`));var Ze=xe,le=Ce;Object.assign(u,x),x=null;var ze=u.wasmBinary,oe,Ve,W=!1,Pe,Le,Ne,fr,ye,Ae,cr,be,gr,ce=r=>r.startsWith("file://");function de(){return oe.buffer!=Le.buffer&&Fe(),Le}function Ee(){return oe.buffer!=Le.buffer&&Fe(),Ne}function Qe(){return oe.buffer!=Le.buffer&&Fe(),fr}function I(){return oe.buffer!=Le.buffer&&Fe(),ye}function Q(){return oe.buffer!=Le.buffer&&Fe(),Ae}function Je(){return oe.buffer!=Le.buffer&&Fe(),cr}function he(){return oe.buffer!=Le.buffer&&Fe(),gr}if(T){let r=function(a){try{var c=a.data,p=c.Yb;if(p==="load"){let w=[];self.onmessage=E=>w.push(E),self.startWorker=()=>{postMessage({Yb:"loaded"});for(let E of w)r(E);self.onmessage=r};for(let E of c.fc)(!u[E]||u[E].proxy)&&(u[E]=(...C)=>{postMessage({Yb:"callHandler",ec:E,args:C})},E=="print"&&(Ze=u[E]),E=="printErr"&&(le=u[E]));oe=c.nc,Fe(),tr(c.oc)}else if(p==="run"){Qr(c.Xb),ur(c.Xb,0,0,1,0,0),xr(),nt(c.Xb),te||=!0;try{ar(c.jc,c.ac)}catch(w){if(w!="unwind")throw w}}else c.target!=="setimmediate"&&(p==="checkMailbox"?te&&Er():p&&(le(`worker: received unknown command ${p}`),le(c)))}catch(w){throw Ie(),w}};var tr;if(A){var nr=_.parentPort;nr.on("message",a=>onmessage({data:a})),Object.assign(globalThis,{self:global,postMessage:a=>nr.postMessage(a)})}var te=!1;le=function(...a){a=a.join(" "),A?re.writeSync(2,a+`
`):console.error(a)},self.alert=function(...a){postMessage({Yb:"alert",text:a.join(" "),lc:Se()})},self.onunhandledrejection=a=>{throw a.reason||a},self.onmessage=r}function Fe(){var r=oe.buffer;u.HEAP8=Le=new Int8Array(r),u.HEAP16=fr=new Int16Array(r),u.HEAPU8=Ne=new Uint8Array(r),u.HEAPU16=new Uint16Array(r),u.HEAP32=ye=new Int32Array(r),u.HEAPU32=Ae=new Uint32Array(r),u.HEAPF32=cr=new Float32Array(r),u.HEAPF64=gr=new Float64Array(r),u.HEAP64=be=new BigInt64Array(r),u.HEAPU64=new BigUint64Array(r)}T||(oe=new WebAssembly.Memory({initial:256,maximum:65536,shared:!0}),Fe());function Vr(){T?startWorker(u):F._a()}var De=0,dr=null;function pt(){if(De--,De==0&&dr){var r=dr;dr=null,r()}}function Re(r){throw r="Aborted("+r+")",le(r),W=!0,r=new WebAssembly.RuntimeError(r+". Build with -sASSERTIONS for more info."),v(r),r}var br;async function Rr(r){if(!ze)try{var a=await L(r);return new Uint8Array(a)}catch{}if(r==br&&ze)r=new Uint8Array(ze);else if(Z)r=Z(r);else throw"both async and sync fetching of the wasm failed";return r}async function mt(r,a){try{var c=await Rr(r);return await WebAssembly.instantiate(c,a)}catch(p){le(`failed to asynchronously prepare wasm: ${p}`),Re(p)}}async function qr(r){var a=br;if(!ze&&typeof WebAssembly.instantiateStreaming=="function"&&!ce(a)&&!A)try{var c=fetch(a,{credentials:"same-origin"});return await WebAssembly.instantiateStreaming(c,r)}catch(p){le(`wasm streaming compile failed: ${p}`),le("falling back to ArrayBuffer instantiation")}return mt(a,r)}function wt(){return Me={Oa:vt,E:on,S:an,b:un,r:Et,B:ln,Sa:fn,d:cn,la:rt,g:sn,C:Tt,Ba:St,ha:Ot,ja:wr,Ca:Ct,za:Pt,sa:Rt,ya:Mt,X:Ut,ia:xt,fa:Lt,Aa:Nt,ga:Ft,Ha:dn,va:hn,Ya:pn,ma:mn,Va:It,T:wn,ua:nt,Ea:ot,pa:at,qa:vn,ra:yn,na:zt,oa:sr,Wa:Wt,Ja:bn,Ga:kn,da:Ht,U:Gt,Fa:En,Y:An,Da:Tn,Za:Dr,D:gn,N:Sn,Na:On,Xa:Cn,La:i,Ka:l,wa:S,xa:U,ka:Kr,I:D,W:X,ta:J,V:Y,Ua:Pi,Q:zi,_:qi,O:Oi,L:Ni,aa:Gi,o:Ti,e:li,c:si,M:xi,f:fi,m:di,k:Ei,F:pi,R:_i,j:Si,ca:Ui,Ma:Ki,K:ji,Pa:Xi,z:Li,w:wi,H:Bi,A:Ci,G:Wi,s:mi,l:ui,ba:Ii,i:ii,h:hi,Z:Yi,$:Vi,n:ci,p:vi,q:gi,v:bi,t:Ai,x:ki,ea:Mi,Ta:Ri,u:$i,Ra:Fi,J:Hi,y:yi,Qa:Di,P:K,a:oe,Ia:Yr},{a:Me}}var qe={1285017:()=>typeof wasmOffsetConverter<"u",1285074:(r,a,c,p,w)=>{if(typeof u>"u"||!u.Zb)return 1;if(r=tt(Number(r>>>0)),r.startsWith("./")&&(r=r.substring(2)),r=u.Zb.get(r),!r)return 2;if(a=Number(a>>>0),c=Number(c>>>0),p=Number(p>>>0),a+c>r.byteLength)return 3;try{let E=r.subarray(a,a+c);switch(w){case 0:Ee().set(E,p>>>0);break;case 1:u.qc(p,E);break;default:return 4}return 0}catch{return 4}}};function vt(){return typeof wasmOffsetConverter<"u"}class z{name="ExitStatus";constructor(a){this.message=`Program terminated with exit(${a})`,this.status=a}}var yt=r=>{r.terminate(),r.onmessage=()=>{}},Mr=[],Ur=r=>{Te.length==0&&(or(),bt(Te[0]));var a=Te.pop();if(!a)return 6;pr.push(a),Ye[r.Xb]=a,a.Xb=r.Xb;var c={Yb:"run",jc:r.ic,ac:r.ac,Xb:r.Xb};return A&&a.unref(),a.postMessage(c,r.dc),0},hr=0,se=(r,a,...c)=>{for(var p=2*c.length,w=G(),E=Rn(8*p),C=E>>>3,B=0;B<c.length;B++){var V=c[B];typeof V=="bigint"?(be[C+2*B]=1n,be[C+2*B+1]=V):(be[C+2*B]=0n,he()[C+2*B+1>>>0]=V)}return r=lr(r,0,p,E,a),H(w),r};function Yr(r){if(T)return se(0,1,r);if(Pe=r,!(0<hr)){for(var a of pr)yt(a);for(a of Te)yt(a);Te=[],pr=[],Ye={},W=!0}R(r,new z(r))}function Xr(r){if(T)return se(1,0,r);Kr(r)}var Kr=r=>{if(Pe=r,T)throw Xr(r),"unwind";Yr(r)},Te=[],pr=[],Zr=[],Ye={};function nn(){for(var r=u.numThreads-1;r--;)or();Mr.unshift(()=>{De++,s(()=>pt())})}var gt=r=>{var a=r.Xb;delete Ye[a],Te.push(r),pr.splice(pr.indexOf(r),1),r.Xb=0,we(a)};function xr(){Zr.forEach(r=>r())}var bt=r=>new Promise(a=>{r.onmessage=E=>{E=E.data;var C=E.Yb;if(E.$b&&E.$b!=Se()){var B=Ye[E.$b];B?B.postMessage(E,E.dc):le(`Internal error! Worker sent a message "${C}" to target pthread ${E.$b}, but that thread no longer exists!`)}else C==="checkMailbox"?Er():C==="spawnThread"?Ur(E):C==="cleanupThread"?gt(Ye[E.kc]):C==="loaded"?(r.loaded=!0,A&&!r.Xb&&r.unref(),a(r)):C==="alert"?alert(`Thread ${E.lc}: ${E.text}`):E.target==="setimmediate"?r.postMessage(E):C==="callHandler"?u[E.ec](...E.args):C&&le(`worker sent an unknown command ${C}`)},r.onerror=E=>{throw le(`worker sent an error! ${E.filename}:${E.lineno}: ${E.message}`),E},A&&(r.on("message",E=>r.onmessage({data:E})),r.on("error",E=>r.onerror(E)));var c=[],p=[],w;for(w of p)u.propertyIsEnumerable(w)&&c.push(w);r.postMessage({Yb:"load",fc:c,nc:oe,oc:Ve})});function s(r){T?r():Promise.all(Te.map(bt)).then(r)}function or(){var r=new Worker(new URL(self.location.href),{type:"module",workerData:"em-pthread",name:"em-pthread"});Te.push(r)}var Qr=r=>{Fe();var a=Q()[r+52>>>2>>>0];r=Q()[r+56>>>2>>>0],Eo(a,a-r),H(a)},ee=[],me,N=r=>{var a=ee[r];return a||(r>=ee.length&&(ee.length=r+1),ee[r]=a=me.get(r)),a},ar=(r,a)=>{hr=0,r=N(r)(a),0<hr?Pe=r:Pn(r)},Lr=[],mr=0;function on(r){r>>>=0;var a=new Jr(r);if(de()[a.Wb+12>>>0]==0){var c=1;de()[a.Wb+12>>>0]=c,mr--}return c=0,de()[a.Wb+13>>>0]=c,Lr.push(a),ko(r),To(r)}var er=0,an=()=>{q(0,0);var r=Lr.pop();_o(r.bc),er=0};class Jr{constructor(a){this.bc=a,this.Wb=a-24}}function sn(r){throw er||=r>>>0,er}var et=r=>{var a=er;if(!a)return it(0),0;var c=new Jr(a);Q()[c.Wb+16>>>2>>>0]=a;var p=Q()[c.Wb+4>>>2>>>0];if(!p)return it(0),a;for(var w of r){if(w===0||w===p)break;if(Ao(w,p,c.Wb+16))return it(w),a}return it(p),a};function un(){return et([])}function Et(r){return et([r>>>0])}function ln(r,a){return et([r>>>0,a>>>0])}var fn=()=>{var r=Lr.pop();r||Re("no exception to throw");var a=r.bc;if(de()[r.Wb+13>>>0]==0){Lr.push(r);var c=1;de()[r.Wb+13>>>0]=c,c=0,de()[r.Wb+12>>>0]=c,mr++}throw er=a,er};function cn(r,a,c){r>>>=0;var p=new Jr(r);throw a>>>=0,c>>>=0,Q()[p.Wb+16>>>2>>>0]=0,Q()[p.Wb+4>>>2>>>0]=a,Q()[p.Wb+8>>>2>>>0]=c,er=r,mr++,er}function _t(r,a,c,p){return T?se(2,1,r,a,c,p):rt(r,a,c,p)}function rt(r,a,c,p){if(r>>>=0,a>>>=0,c>>>=0,p>>>=0,typeof P>"u")return 6;var w=[];return T&&w.length===0?_t(r,a,c,p):(r={ic:c,Xb:r,ac:p,dc:w},T?(r.Yb="spawnThread",postMessage(r,w),0):Ur(r))}var kt=typeof TextDecoder<"u"?new TextDecoder:void 0,At=(r,a=0,c=NaN)=>{a>>>=0;var p=a+c;for(c=a;r[c]&&!(c>=p);)++c;if(16<c-a&&r.buffer&&kt)return kt.decode(r.buffer instanceof ArrayBuffer?r.subarray(a,c):r.slice(a,c));for(p="";a<c;){var w=r[a++];if(w&128){var E=r[a++]&63;if((w&224)==192)p+=String.fromCharCode((w&31)<<6|E);else{var C=r[a++]&63;w=(w&240)==224?(w&15)<<12|E<<6|C:(w&7)<<18|E<<12|C<<6|r[a++]&63,65536>w?p+=String.fromCharCode(w):(w-=65536,p+=String.fromCharCode(55296|w>>10,56320|w&1023))}}else p+=String.fromCharCode(w)}return p},tt=(r,a)=>(r>>>=0)?At(Ee(),r,a):"";function Tt(r,a,c){return T?se(3,1,r,a,c):0}function St(r,a){if(T)return se(4,1,r,a)}var ir=(r,a,c)=>{var p=Ee();if(a>>>=0,0<c){var w=a;c=a+c-1;for(var E=0;E<r.length;++E){var C=r.charCodeAt(E);if(55296<=C&&57343>=C){var B=r.charCodeAt(++E);C=65536+((C&1023)<<10)|B&1023}if(127>=C){if(a>=c)break;p[a++>>>0]=C}else{if(2047>=C){if(a+1>=c)break;p[a++>>>0]=192|C>>6}else{if(65535>=C){if(a+2>=c)break;p[a++>>>0]=224|C>>12}else{if(a+3>=c)break;p[a++>>>0]=240|C>>18,p[a++>>>0]=128|C>>12&63}p[a++>>>0]=128|C>>6&63}p[a++>>>0]=128|C&63}}p[a>>>0]=0,r=a-w}else r=0;return r};function Ot(r,a){if(T)return se(5,1,r,a)}function wr(r,a,c){if(T)return se(6,1,r,a,c)}function Ct(r,a,c){return T?se(7,1,r,a,c):0}function Pt(r,a){if(T)return se(8,1,r,a)}function Rt(r,a,c){if(T)return se(9,1,r,a,c)}function Mt(r,a,c,p){if(T)return se(10,1,r,a,c,p)}function Ut(r,a,c,p){if(T)return se(11,1,r,a,c,p)}function xt(r,a,c,p){if(T)return se(12,1,r,a,c,p)}function Lt(r){if(T)return se(13,1,r)}function Nt(r,a){if(T)return se(14,1,r,a)}function Ft(r,a,c){if(T)return se(15,1,r,a,c)}var dn=()=>Re("");function hn(r){ur(r>>>0,!g,1,!b,131072,!1),xr()}var Dt=r=>{if(!W)try{if(r(),!(0<hr))try{T?Pn(Pe):Kr(Pe)}catch(a){a instanceof z||a=="unwind"||R(1,a)}}catch(a){a instanceof z||a=="unwind"||R(1,a)}};function nt(r){r>>>=0,typeof Atomics.mc=="function"&&(Atomics.mc(I(),r>>>2,r).value.then(Er),r+=128,Atomics.store(I(),r>>>2,1))}var Er=()=>{var r=Se();r&&(nt(r),Dt(bo))};function pn(r,a){r>>>=0,r==a>>>0?setTimeout(Er):T?postMessage({$b:r,Yb:"checkMailbox"}):(r=Ye[r])&&r.postMessage({Yb:"checkMailbox"})}var Nr=[];function mn(r,a,c,p,w){for(a>>>=0,p/=2,Nr.length=p,c=w>>>0>>>3,w=0;w<p;w++)Nr[w]=be[c+2*w]?be[c+2*w+1]:he()[c+2*w+1>>>0];return(a?qe[a]:fe[r])(...Nr)}var It=()=>{hr=0};function wn(r){r>>>=0,T?postMessage({Yb:"cleanupThread",kc:r}):gt(Ye[r])}function ot(r){A&&Ye[r>>>0].ref()}function at(r,a){r=-9007199254740992>r||9007199254740992<r?NaN:Number(r),a>>>=0,r=new Date(1e3*r),I()[a>>>2>>>0]=r.getUTCSeconds(),I()[a+4>>>2>>>0]=r.getUTCMinutes(),I()[a+8>>>2>>>0]=r.getUTCHours(),I()[a+12>>>2>>>0]=r.getUTCDate(),I()[a+16>>>2>>>0]=r.getUTCMonth(),I()[a+20>>>2>>>0]=r.getUTCFullYear()-1900,I()[a+24>>>2>>>0]=r.getUTCDay(),r=(r.getTime()-Date.UTC(r.getUTCFullYear(),0,1,0,0,0,0))/864e5|0,I()[a+28>>>2>>>0]=r}var Bt=r=>r%4===0&&(r%100!==0||r%400===0),jt=[0,31,60,91,121,152,182,213,244,274,305,335],$t=[0,31,59,90,120,151,181,212,243,273,304,334];function vn(r,a){r=-9007199254740992>r||9007199254740992<r?NaN:Number(r),a>>>=0,r=new Date(1e3*r),I()[a>>>2>>>0]=r.getSeconds(),I()[a+4>>>2>>>0]=r.getMinutes(),I()[a+8>>>2>>>0]=r.getHours(),I()[a+12>>>2>>>0]=r.getDate(),I()[a+16>>>2>>>0]=r.getMonth(),I()[a+20>>>2>>>0]=r.getFullYear()-1900,I()[a+24>>>2>>>0]=r.getDay();var c=(Bt(r.getFullYear())?jt:$t)[r.getMonth()]+r.getDate()-1|0;I()[a+28>>>2>>>0]=c,I()[a+36>>>2>>>0]=-(60*r.getTimezoneOffset()),c=new Date(r.getFullYear(),6,1).getTimezoneOffset();var p=new Date(r.getFullYear(),0,1).getTimezoneOffset();r=(c!=p&&r.getTimezoneOffset()==Math.min(p,c))|0,I()[a+32>>>2>>>0]=r}function yn(r){r>>>=0;var a=new Date(I()[r+20>>>2>>>0]+1900,I()[r+16>>>2>>>0],I()[r+12>>>2>>>0],I()[r+8>>>2>>>0],I()[r+4>>>2>>>0],I()[r>>>2>>>0],0),c=I()[r+32>>>2>>>0],p=a.getTimezoneOffset(),w=new Date(a.getFullYear(),6,1).getTimezoneOffset(),E=new Date(a.getFullYear(),0,1).getTimezoneOffset(),C=Math.min(E,w);return 0>c?I()[r+32>>>2>>>0]=+(w!=E&&C==p):0<c!=(C==p)&&(w=Math.max(E,w),a.setTime(a.getTime()+6e4*((0<c?C:w)-p))),I()[r+24>>>2>>>0]=a.getDay(),c=(Bt(a.getFullYear())?jt:$t)[a.getMonth()]+a.getDate()-1|0,I()[r+28>>>2>>>0]=c,I()[r>>>2>>>0]=a.getSeconds(),I()[r+4>>>2>>>0]=a.getMinutes(),I()[r+8>>>2>>>0]=a.getHours(),I()[r+12>>>2>>>0]=a.getDate(),I()[r+16>>>2>>>0]=a.getMonth(),I()[r+20>>>2>>>0]=a.getYear(),r=a.getTime(),BigInt(isNaN(r)?-1:r/1e3)}function zt(r,a,c,p,w,E,C){return T?se(16,1,r,a,c,p,w,E,C):-52}function sr(r,a,c,p,w,E){if(T)return se(17,1,r,a,c,p,w,E)}var _r={},gn=()=>performance.timeOrigin+performance.now();function Wt(r,a){if(T)return se(18,1,r,a);if(_r[r]&&(clearTimeout(_r[r].id),delete _r[r]),!a)return 0;var c=setTimeout(()=>{delete _r[r],Dt(()=>go(r,performance.timeOrigin+performance.now()))},a);return _r[r]={id:c,rc:a},0}function bn(r,a,c,p){r>>>=0,a>>>=0,c>>>=0,p>>>=0;var w=new Date().getFullYear(),E=new Date(w,0,1).getTimezoneOffset();w=new Date(w,6,1).getTimezoneOffset();var C=Math.max(E,w);Q()[r>>>2>>>0]=60*C,I()[a>>>2>>>0]=+(E!=w),a=B=>{var V=Math.abs(B);return`UTC${0<=B?"-":"+"}${String(Math.floor(V/60)).padStart(2,"0")}${String(V%60).padStart(2,"0")}`},r=a(E),a=a(w),w<E?(ir(r,c,17),ir(a,p,17)):(ir(r,p,17),ir(a,c,17))}var En=()=>Date.now(),_n=1;function kn(r,a,c){if(!(0<=r&&3>=r))return 28;if(r===0)r=Date.now();else if(_n)r=performance.timeOrigin+performance.now();else return 52;return be[c>>>0>>>3]=BigInt(Math.round(1e6*r)),0}var Fr=[];function Ht(r,a,c){r>>>=0,a>>>=0,c>>>=0,Fr.length=0;for(var p;p=Ee()[a++>>>0];){var w=p!=105;w&=p!=112,c+=w&&c%8?4:0,Fr.push(p==112?Q()[c>>>2>>>0]:p==106?be[c>>>3]:p==105?I()[c>>>2>>>0]:he()[c>>>3>>>0]),c+=w?8:4}return qe[r](...Fr)}var Gt=()=>{};function An(r,a){return le(tt(r>>>0,a>>>0))}var Tn=()=>{throw hr+=1,"unwind"};function Dr(){return 4294901760}var Sn=()=>A?O("os").cpus().length:navigator.hardwareConcurrency;function On(){return Re("Cannot use emscripten_pc_get_function without -sUSE_OFFSET_CONVERTER"),0}function Cn(r){r>>>=0;var a=Ee().length;if(r<=a||4294901760<r)return!1;for(var c=1;4>=c;c*=2){var p=a*(1+.2/c);p=Math.min(p,r+100663296);e:{p=(Math.min(4294901760,65536*Math.ceil(Math.max(r,p)/65536))-oe.buffer.byteLength+65535)/65536|0;try{oe.grow(p),Fe();var w=1;break e}catch{}w=void 0}if(w)return!0}return!1}var rr=()=>(Re("Cannot use convertFrameToPC (needed by __builtin_return_address) without -sUSE_OFFSET_CONVERTER"),0),e={},t=r=>{r.forEach(a=>{var c=rr();c&&(e[c]=a)})};function i(){var r=Error().stack.toString().split(`
`);return r[0]=="Error"&&r.shift(),t(r),e.cc=rr(),e.hc=r,e.cc}function l(r,a,c){if(r>>>=0,a>>>=0,e.cc==r)var p=e.hc;else p=Error().stack.toString().split(`
`),p[0]=="Error"&&p.shift(),t(p);for(var w=3;p[w]&&rr()!=r;)++w;for(r=0;r<c&&p[r+w];++r)I()[a+4*r>>>2>>>0]=rr();return r}var h={},y=()=>{if(!k){var r={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:(typeof navigator=="object"&&navigator.languages&&navigator.languages[0]||"C").replace("-","_")+".UTF-8",_:j||"./this.program"},a;for(a in h)h[a]===void 0?delete r[a]:r[a]=h[a];var c=[];for(a in r)c.push(`${a}=${r[a]}`);k=c}return k},k;function S(r,a){if(T)return se(19,1,r,a);r>>>=0,a>>>=0;var c=0;return y().forEach((p,w)=>{var E=a+c;for(w=Q()[r+4*w>>>2>>>0]=E,E=0;E<p.length;++E)de()[w++>>>0]=p.charCodeAt(E);de()[w>>>0]=0,c+=p.length+1}),0}function U(r,a){if(T)return se(20,1,r,a);r>>>=0,a>>>=0;var c=y();Q()[r>>>2>>>0]=c.length;var p=0;return c.forEach(w=>p+=w.length+1),Q()[a>>>2>>>0]=p,0}function D(r){return T?se(21,1,r):52}function X(r,a,c,p){return T?se(22,1,r,a,c,p):52}function J(r,a,c,p){return T?se(23,1,r,a,c,p):70}var $=[null,[],[]];function Y(r,a,c,p){if(T)return se(24,1,r,a,c,p);a>>>=0,c>>>=0,p>>>=0;for(var w=0,E=0;E<c;E++){var C=Q()[a>>>2>>>0],B=Q()[a+4>>>2>>>0];a+=8;for(var V=0;V<B;V++){var ae=Ee()[C+V>>>0],pe=$[r];ae===0||ae===10?((r===1?Ze:le)(At(pe)),pe.length=0):pe.push(ae)}w+=B}return Q()[p>>>2>>>0]=w,0}function K(r){return r>>>0}T||nn();var fe=[Yr,Xr,_t,Tt,St,Ot,wr,Ct,Pt,Rt,Mt,Ut,xt,Lt,Nt,Ft,zt,sr,Wt,S,U,D,X,J,Y],Me,F;(async function(){function r(p,w){return F=p.exports,F=Zi(),Zr.push(F.Eb),me=F.Cb,Ve=w,pt(),F}De++;var a=wt();if(u.instantiateWasm)return new Promise(p=>{u.instantiateWasm(a,(w,E)=>{r(w,E),p(w.exports)})});if(T)return new Promise(p=>{tr=w=>{var E=new WebAssembly.Instance(w,wt());p(r(E,w))}});br??=u.locateFile?u.locateFile?u.locateFile("ort-wasm-simd-threaded.wasm",M):M+"ort-wasm-simd-threaded.wasm":new URL("ort-wasm-simd-threaded.wasm",self.location.href).href;try{var c=await qr(a);return r(c.instance,c.module)}catch(p){return v(p),Promise.reject(p)}})(),u._OrtInit=(r,a)=>(u._OrtInit=F.$a)(r,a),u._OrtGetLastError=(r,a)=>(u._OrtGetLastError=F.ab)(r,a),u._OrtCreateSessionOptions=(r,a,c,p,w,E,C,B,V,ae)=>(u._OrtCreateSessionOptions=F.bb)(r,a,c,p,w,E,C,B,V,ae),u._OrtAppendExecutionProvider=(r,a)=>(u._OrtAppendExecutionProvider=F.cb)(r,a),u._OrtAddFreeDimensionOverride=(r,a,c)=>(u._OrtAddFreeDimensionOverride=F.db)(r,a,c),u._OrtAddSessionConfigEntry=(r,a,c)=>(u._OrtAddSessionConfigEntry=F.eb)(r,a,c),u._OrtReleaseSessionOptions=r=>(u._OrtReleaseSessionOptions=F.fb)(r),u._OrtCreateSession=(r,a,c)=>(u._OrtCreateSession=F.gb)(r,a,c),u._OrtReleaseSession=r=>(u._OrtReleaseSession=F.hb)(r),u._OrtGetInputOutputCount=(r,a,c)=>(u._OrtGetInputOutputCount=F.ib)(r,a,c),u._OrtGetInputName=(r,a)=>(u._OrtGetInputName=F.jb)(r,a),u._OrtGetOutputName=(r,a)=>(u._OrtGetOutputName=F.kb)(r,a),u._OrtFree=r=>(u._OrtFree=F.lb)(r),u._OrtCreateTensor=(r,a,c,p,w,E)=>(u._OrtCreateTensor=F.mb)(r,a,c,p,w,E),u._OrtGetTensorData=(r,a,c,p,w)=>(u._OrtGetTensorData=F.nb)(r,a,c,p,w),u._OrtReleaseTensor=r=>(u._OrtReleaseTensor=F.ob)(r),u._OrtCreateRunOptions=(r,a,c,p)=>(u._OrtCreateRunOptions=F.pb)(r,a,c,p),u._OrtAddRunConfigEntry=(r,a,c)=>(u._OrtAddRunConfigEntry=F.qb)(r,a,c),u._OrtReleaseRunOptions=r=>(u._OrtReleaseRunOptions=F.rb)(r),u._OrtCreateBinding=r=>(u._OrtCreateBinding=F.sb)(r),u._OrtBindInput=(r,a,c)=>(u._OrtBindInput=F.tb)(r,a,c),u._OrtBindOutput=(r,a,c,p)=>(u._OrtBindOutput=F.ub)(r,a,c,p),u._OrtClearBoundOutputs=r=>(u._OrtClearBoundOutputs=F.vb)(r),u._OrtReleaseBinding=r=>(u._OrtReleaseBinding=F.wb)(r),u._OrtRunWithBinding=(r,a,c,p,w)=>(u._OrtRunWithBinding=F.xb)(r,a,c,p,w),u._OrtRun=(r,a,c,p,w,E,C,B)=>(u._OrtRun=F.yb)(r,a,c,p,w,E,C,B),u._OrtEndProfiling=r=>(u._OrtEndProfiling=F.zb)(r);var Se=()=>(Se=F.Ab)();u._free=r=>(u._free=F.Bb)(r),u._malloc=r=>(u._malloc=F.Db)(r);var ur=(r,a,c,p,w,E)=>(ur=F.Fb)(r,a,c,p,w,E),Ie=()=>(Ie=F.Gb)(),lr=(r,a,c,p,w)=>(lr=F.Hb)(r,a,c,p,w),we=r=>(we=F.Ib)(r),Pn=r=>(Pn=F.Jb)(r),go=(r,a)=>(go=F.Kb)(r,a),bo=()=>(bo=F.Lb)(),q=(r,a)=>(q=F.Mb)(r,a),it=r=>(it=F.Nb)(r),Eo=(r,a)=>(Eo=F.Ob)(r,a),H=r=>(H=F.Pb)(r),Rn=r=>(Rn=F.Qb)(r),G=()=>(G=F.Rb)(),_o=r=>(_o=F.Sb)(r),ko=r=>(ko=F.Tb)(r),Ao=(r,a,c)=>(Ao=F.Ub)(r,a,c),To=r=>(To=F.Vb)(r);function ii(r,a,c){var p=G();try{N(r)(a,c)}catch(w){if(H(p),w!==w+0)throw w;q(1,0)}}function si(r,a,c){var p=G();try{return N(r)(a,c)}catch(w){if(H(p),w!==w+0)throw w;q(1,0)}}function ui(r,a){var c=G();try{N(r)(a)}catch(p){if(H(c),p!==p+0)throw p;q(1,0)}}function li(r,a){var c=G();try{return N(r)(a)}catch(p){if(H(c),p!==p+0)throw p;q(1,0)}}function fi(r,a,c,p){var w=G();try{return N(r)(a,c,p)}catch(E){if(H(w),E!==E+0)throw E;q(1,0)}}function ci(r,a,c,p,w){var E=G();try{N(r)(a,c,p,w)}catch(C){if(H(E),C!==C+0)throw C;q(1,0)}}function di(r,a,c,p,w){var E=G();try{return N(r)(a,c,p,w)}catch(C){if(H(E),C!==C+0)throw C;q(1,0)}}function hi(r,a,c,p){var w=G();try{N(r)(a,c,p)}catch(E){if(H(w),E!==E+0)throw E;q(1,0)}}function pi(r,a,c,p,w,E,C){var B=G();try{return N(r)(a,c,p,w,E,C)}catch(V){if(H(B),V!==V+0)throw V;q(1,0)}}function mi(r){var a=G();try{N(r)()}catch(c){if(H(a),c!==c+0)throw c;q(1,0)}}function wi(r,a,c){var p=G();try{return N(r)(a,c)}catch(w){if(H(p),w!==w+0)throw w;q(1,0)}}function vi(r,a,c,p,w,E){var C=G();try{N(r)(a,c,p,w,E)}catch(B){if(H(C),B!==B+0)throw B;q(1,0)}}function yi(r,a,c){var p=G();try{N(r)(a,c)}catch(w){if(H(p),w!==w+0)throw w;q(1,0)}}function gi(r,a,c,p,w,E,C){var B=G();try{N(r)(a,c,p,w,E,C)}catch(V){if(H(B),V!==V+0)throw V;q(1,0)}}function bi(r,a,c,p,w,E,C,B){var V=G();try{N(r)(a,c,p,w,E,C,B)}catch(ae){if(H(V),ae!==ae+0)throw ae;q(1,0)}}function Ei(r,a,c,p,w,E){var C=G();try{return N(r)(a,c,p,w,E)}catch(B){if(H(C),B!==B+0)throw B;q(1,0)}}function _i(r,a,c,p,w,E,C,B){var V=G();try{return N(r)(a,c,p,w,E,C,B)}catch(ae){if(H(V),ae!==ae+0)throw ae;q(1,0)}}function ki(r,a,c,p,w,E,C,B,V,ae){var pe=G();try{N(r)(a,c,p,w,E,C,B,V,ae)}catch(_e){if(H(pe),_e!==_e+0)throw _e;q(1,0)}}function Ai(r,a,c,p,w,E,C,B,V){var ae=G();try{N(r)(a,c,p,w,E,C,B,V)}catch(pe){if(H(ae),pe!==pe+0)throw pe;q(1,0)}}function Ti(r){var a=G();try{return N(r)()}catch(c){if(H(a),c!==c+0)throw c;q(1,0)}}function Si(r,a,c,p,w,E,C,B,V,ae){var pe=G();try{return N(r)(a,c,p,w,E,C,B,V,ae)}catch(_e){if(H(pe),_e!==_e+0)throw _e;q(1,0)}}function Oi(r,a,c){var p=G();try{return N(r)(a,c)}catch(w){if(H(p),w!==w+0)throw w;q(1,0)}}function Ci(r,a,c,p){var w=G();try{return N(r)(a,c,p)}catch(E){if(H(w),E!==E+0)throw E;return q(1,0),0n}}function Pi(r,a,c){var p=G();try{return N(r)(a,c)}catch(w){if(H(p),w!==w+0)throw w;q(1,0)}}function Ri(r,a,c,p,w,E,C,B,V,ae,pe,_e){var Be=G();try{N(r)(a,c,p,w,E,C,B,V,ae,pe,_e)}catch(kr){if(H(Be),kr!==kr+0)throw kr;q(1,0)}}function Mi(r,a,c,p,w,E,C,B,V,ae,pe){var _e=G();try{N(r)(a,c,p,w,E,C,B,V,ae,pe)}catch(Be){if(H(_e),Be!==Be+0)throw Be;q(1,0)}}function Ui(r,a,c,p,w,E,C,B,V,ae,pe){var _e=G();try{return N(r)(a,c,p,w,E,C,B,V,ae,pe)}catch(Be){if(H(_e),Be!==Be+0)throw Be;q(1,0)}}function xi(r,a,c,p){var w=G();try{return N(r)(a,c,p)}catch(E){if(H(w),E!==E+0)throw E;q(1,0)}}function Li(r,a,c,p){var w=G();try{return N(r)(a,c,p)}catch(E){if(H(w),E!==E+0)throw E;q(1,0)}}function Ni(r,a,c,p){var w=G();try{return N(r)(a,c,p)}catch(E){if(H(w),E!==E+0)throw E;q(1,0)}}function Fi(r,a,c,p,w,E,C,B,V,ae,pe,_e,Be,kr){var st=G();try{N(r)(a,c,p,w,E,C,B,V,ae,pe,_e,Be,kr)}catch(Un){if(H(st),Un!==Un+0)throw Un;q(1,0)}}function Di(r,a,c,p,w){var E=G();try{N(r)(a,c,p,w)}catch(C){if(H(E),C!==C+0)throw C;q(1,0)}}function Ii(r,a,c){var p=G();try{N(r)(a,c)}catch(w){if(H(p),w!==w+0)throw w;q(1,0)}}function Bi(r,a){var c=G();try{return N(r)(a)}catch(p){if(H(c),p!==p+0)throw p;return q(1,0),0n}}function ji(r,a,c,p,w){var E=G();try{return N(r)(a,c,p,w)}catch(C){if(H(E),C!==C+0)throw C;q(1,0)}}function $i(r,a,c,p,w,E,C,B,V,ae,pe,_e,Be){var kr=G();try{N(r)(a,c,p,w,E,C,B,V,ae,pe,_e,Be)}catch(st){if(H(kr),st!==st+0)throw st;q(1,0)}}function zi(r,a,c,p){var w=G();try{return N(r)(a,c,p)}catch(E){if(H(w),E!==E+0)throw E;q(1,0)}}function Wi(r,a,c,p,w){var E=G();try{return N(r)(a,c,p,w)}catch(C){if(H(E),C!==C+0)throw C;return q(1,0),0n}}function Hi(r,a,c,p,w){var E=G();try{N(r)(a,c,p,w)}catch(C){if(H(E),C!==C+0)throw C;q(1,0)}}function Gi(r,a,c,p,w){var E=G();try{return N(r)(a,c,p,w)}catch(C){if(H(E),C!==C+0)throw C;q(1,0)}}function Vi(r,a,c,p,w){var E=G();try{N(r)(a,c,p,w)}catch(C){if(H(E),C!==C+0)throw C;q(1,0)}}function qi(r,a,c,p,w){var E=G();try{return N(r)(a,c,p,w)}catch(C){if(H(E),C!==C+0)throw C;q(1,0)}}function Yi(r,a,c,p,w){var E=G();try{N(r)(a,c,p,w)}catch(C){if(H(E),C!==C+0)throw C;q(1,0)}}function Xi(r,a,c,p,w,E,C){var B=G();try{return N(r)(a,c,p,w,E,C)}catch(V){if(H(B),V!==V+0)throw V;q(1,0)}}function Ki(r,a,c,p,w,E,C){var B=G();try{return N(r)(a,c,p,w,E,C)}catch(V){if(H(B),V!==V+0)throw V;q(1,0)}}function Zi(){var r=F;r=Object.assign({},r);var a=p=>()=>p()>>>0,c=p=>w=>p(w)>>>0;return r.Ab=a(r.Ab),r.Db=c(r.Db),r.Qb=c(r.Qb),r.Rb=a(r.Rb),r.Vb=c(r.Vb),r}u.stackSave=()=>G(),u.stackRestore=r=>H(r),u.stackAlloc=r=>Rn(r),u.setValue=function(r,a,c="i8"){switch(c.endsWith("*")&&(c="*"),c){case"i1":de()[r>>>0]=a;break;case"i8":de()[r>>>0]=a;break;case"i16":Qe()[r>>>1>>>0]=a;break;case"i32":I()[r>>>2>>>0]=a;break;case"i64":be[r>>>3]=BigInt(a);break;case"float":Je()[r>>>2>>>0]=a;break;case"double":he()[r>>>3>>>0]=a;break;case"*":Q()[r>>>2>>>0]=a;break;default:Re(`invalid type for setValue: ${c}`)}},u.getValue=function(r,a="i8"){switch(a.endsWith("*")&&(a="*"),a){case"i1":return de()[r>>>0];case"i8":return de()[r>>>0];case"i16":return Qe()[r>>>1>>>0];case"i32":return I()[r>>>2>>>0];case"i64":return be[r>>>3];case"float":return Je()[r>>>2>>>0];case"double":return he()[r>>>3>>>0];case"*":return Q()[r>>>2>>>0];default:Re(`invalid type for getValue: ${a}`)}},u.UTF8ToString=tt,u.stringToUTF8=ir,u.lengthBytesUTF8=r=>{for(var a=0,c=0;c<r.length;++c){var p=r.charCodeAt(c);127>=p?a++:2047>=p?a+=2:55296<=p&&57343>=p?(a+=4,++c):a+=3}return a};function Mn(){if(0<De)dr=Mn;else if(T)d(u),Vr();else{for(;0<Mr.length;)Mr.shift()(u);0<De?dr=Mn:(u.calledRun=!0,W||(Vr(),d(u)))}}return Mn(),u.PTR_SIZE=4,f=m,f})})(),Oo=as});var Kn,is,ss,us,ls,ne,Zn,fs,Ho,ut,vr,Qt,Po,Go,Vo,cs,qo,ds,xn,He,Yo,ue,hs,Xo,Ko,ps,qt,Zo,Qo,Jo,ea,ra,ms,Cr,dt,Ln,ta,ws,na,oa,vs,$e,Qn,Ue,aa,qn,Nn,$r,zr,ia,sa,ys,rn,gs,bs,Es,_s,ks,As,Wr,Jn,la,Fn,Dn,fa,Ts,In,Ro,je,eo,Yt,Mo,Uo,Bn,xo,jn,ca,$n,da,ro,zn,Xt,lt,Wn,Lo,No,to,Oe,Hr,ke,Jt,ie,no,ha,Ss,Fo,Do,Io,Bo,pa,Os,Br,ma,jr,wa,va,oo,ao,ya,ga,io,ba,jo,so,uo,Tr,$o,en,lo,fo,Hn,co,ho,po,Ea,yr,We,Ir,ft,ct,Kt,Gn,Zt,Sr,Or,zo,_a,ka,Aa,Ta,Sa,Oa,Ca,Pa,Vn,Wo,Ra,Cs,Ma,Yn,Xn,Ua,Ps,Rs,xa=Ar(()=>{Co();/*!
 * ONNX Runtime Web v1.21.0
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License.
 */Kn=Object.defineProperty,is=Object.getOwnPropertyDescriptor,ss=Object.getOwnPropertyNames,us=Object.prototype.hasOwnProperty,ls=(n=>typeof Xe<"u"?Xe:typeof Proxy<"u"?new Proxy(n,{get:(o,f)=>(typeof Xe<"u"?Xe:o)[f]}):n)(function(n){if(typeof Xe<"u")return Xe.apply(this,arguments);throw Error('Dynamic require of "'+n+'" is not supported')}),ne=(n,o)=>()=>(n&&(o=n(n=0)),o),Zn=(n,o)=>{for(var f in o)Kn(n,f,{get:o[f],enumerable:!0})},fs=(n,o,f,u)=>{if(o&&typeof o=="object"||typeof o=="function")for(let d of ss(o))!us.call(n,d)&&d!==f&&Kn(n,d,{get:()=>o[d],enumerable:!(u=is(o,d))||u.enumerable});return n},Ho=n=>fs(Kn({},"__esModule",{value:!0}),n),Vo=ne(()=>{"use strict";ut=new Map,vr=[],Qt=(n,o,f)=>{if(o&&typeof o.init=="function"&&typeof o.createInferenceSessionHandler=="function"){let u=ut.get(n);if(u===void 0)ut.set(n,{backend:o,priority:f});else{if(u.priority>f)return;if(u.priority===f&&u.backend!==o)throw new Error(`cannot register backend "${n}" using priority ${f}`)}if(f>=0){let d=vr.indexOf(n);d!==-1&&vr.splice(d,1);for(let v=0;v<vr.length;v++)if(ut.get(vr[v]).priority<=f){vr.splice(v,0,n);return}vr.push(n)}return}throw new TypeError("not a valid backend")},Po=async n=>{let o=ut.get(n);if(!o)return"backend not found.";if(o.initialized)return o.backend;if(o.aborted)return o.error;{let f=!!o.initPromise;try{return f||(o.initPromise=o.backend.init(n)),await o.initPromise,o.initialized=!0,o.backend}catch(u){return f||(o.error=`${u}`,o.aborted=!0),o.error}finally{delete o.initPromise}}},Go=async n=>{let o=n.executionProviders||[],f=o.map(g=>typeof g=="string"?g:g.name),u=f.length===0?vr:f,d,v=[],m=new Set;for(let g of u){let A=await Po(g);typeof A=="string"?v.push({name:g,err:A}):(d||(d=A),d===A&&m.add(g))}if(!d)throw new Error(`no available backend found. ERR: ${v.map(g=>`[${g.name}] ${g.err}`).join(", ")}`);for(let{name:g,err:A}of v)f.includes(g)&&console.warn(`removing requested execution provider "${g}" from session options because it is not available: ${A}`);let b=o.filter(g=>m.has(typeof g=="string"?g:g.name));return[d,new Proxy(n,{get:(g,A)=>A==="executionProviders"?b:Reflect.get(g,A)})]}}),cs=ne(()=>{"use strict";Vo()}),ds=ne(()=>{"use strict";qo="1.21.0"}),Yo=ne(()=>{"use strict";ds(),xn="warning",He={wasm:{},webgl:{},webgpu:{},versions:{common:qo},set logLevel(n){if(n!==void 0){if(typeof n!="string"||["verbose","info","warning","error","fatal"].indexOf(n)===-1)throw new Error(`Unsupported logging level: ${n}`);xn=n}},get logLevel(){return xn}},Object.defineProperty(He,"logLevel",{enumerable:!0})}),hs=ne(()=>{"use strict";Yo(),ue=He}),ps=ne(()=>{"use strict";Xo=(n,o)=>{let f=typeof document<"u"?document.createElement("canvas"):new OffscreenCanvas(1,1);f.width=n.dims[3],f.height=n.dims[2];let u=f.getContext("2d");if(u!=null){let d,v;o?.tensorLayout!==void 0&&o.tensorLayout==="NHWC"?(d=n.dims[2],v=n.dims[3]):(d=n.dims[3],v=n.dims[2]);let m=o?.format!==void 0?o.format:"RGB",b=o?.norm,g,A;b===void 0||b.mean===void 0?g=[255,255,255,255]:typeof b.mean=="number"?g=[b.mean,b.mean,b.mean,b.mean]:(g=[b.mean[0],b.mean[1],b.mean[2],0],b.mean[3]!==void 0&&(g[3]=b.mean[3])),b===void 0||b.bias===void 0?A=[0,0,0,0]:typeof b.bias=="number"?A=[b.bias,b.bias,b.bias,b.bias]:(A=[b.bias[0],b.bias[1],b.bias[2],0],b.bias[3]!==void 0&&(A[3]=b.bias[3]));let T=v*d,O=0,_=T,P=T*2,x=-1;m==="RGBA"?(O=0,_=T,P=T*2,x=T*3):m==="RGB"?(O=0,_=T,P=T*2):m==="RBG"&&(O=0,P=T,_=T*2);for(let j=0;j<v;j++)for(let R=0;R<d;R++){let M=(n.data[O++]-A[0])*g[0],L=(n.data[_++]-A[1])*g[1],Z=(n.data[P++]-A[2])*g[2],re=x===-1?255:(n.data[x++]-A[3])*g[3];u.fillStyle="rgba("+M+","+L+","+Z+","+re+")",u.fillRect(R,j,1,1)}if("toDataURL"in f)return f.toDataURL();throw new Error("toDataURL is not supported")}else throw new Error("Can not access image data")},Ko=(n,o)=>{let f=typeof document<"u"?document.createElement("canvas").getContext("2d"):new OffscreenCanvas(1,1).getContext("2d"),u;if(f!=null){let d,v,m;o?.tensorLayout!==void 0&&o.tensorLayout==="NHWC"?(d=n.dims[2],v=n.dims[1],m=n.dims[3]):(d=n.dims[3],v=n.dims[2],m=n.dims[1]);let b=o!==void 0&&o.format!==void 0?o.format:"RGB",g=o?.norm,A,T;g===void 0||g.mean===void 0?A=[255,255,255,255]:typeof g.mean=="number"?A=[g.mean,g.mean,g.mean,g.mean]:(A=[g.mean[0],g.mean[1],g.mean[2],255],g.mean[3]!==void 0&&(A[3]=g.mean[3])),g===void 0||g.bias===void 0?T=[0,0,0,0]:typeof g.bias=="number"?T=[g.bias,g.bias,g.bias,g.bias]:(T=[g.bias[0],g.bias[1],g.bias[2],0],g.bias[3]!==void 0&&(T[3]=g.bias[3]));let O=v*d;if(o!==void 0&&(o.format!==void 0&&m===4&&o.format!=="RGBA"||m===3&&o.format!=="RGB"&&o.format!=="BGR"))throw new Error("Tensor format doesn't match input tensor dims");let _=4,P=0,x=1,j=2,R=3,M=0,L=O,Z=O*2,re=-1;b==="RGBA"?(M=0,L=O,Z=O*2,re=O*3):b==="RGB"?(M=0,L=O,Z=O*2):b==="RBG"&&(M=0,Z=O,L=O*2),u=f.createImageData(d,v);for(let ve=0;ve<v*d;P+=_,x+=_,j+=_,R+=_,ve++)u.data[P]=(n.data[M++]-T[0])*A[0],u.data[x]=(n.data[L++]-T[1])*A[1],u.data[j]=(n.data[Z++]-T[2])*A[2],u.data[R]=re===-1?255:(n.data[re++]-T[3])*A[3]}else throw new Error("Can not access image data");return u}}),ms=ne(()=>{"use strict";Qn(),qt=(n,o)=>{if(n===void 0)throw new Error("Image buffer must be defined");if(o.height===void 0||o.width===void 0)throw new Error("Image height and width must be defined");if(o.tensorLayout==="NHWC")throw new Error("NHWC Tensor layout is not supported yet");let{height:f,width:u}=o,d=o.norm??{mean:255,bias:0},v,m;typeof d.mean=="number"?v=[d.mean,d.mean,d.mean,d.mean]:v=[d.mean[0],d.mean[1],d.mean[2],d.mean[3]??255],typeof d.bias=="number"?m=[d.bias,d.bias,d.bias,d.bias]:m=[d.bias[0],d.bias[1],d.bias[2],d.bias[3]??0];let b=o.format!==void 0?o.format:"RGBA",g=o.tensorFormat!==void 0&&o.tensorFormat!==void 0?o.tensorFormat:"RGB",A=f*u,T=g==="RGBA"?new Float32Array(A*4):new Float32Array(A*3),O=4,_=0,P=1,x=2,j=3,R=0,M=A,L=A*2,Z=-1;b==="RGB"&&(O=3,_=0,P=1,x=2,j=-1),g==="RGBA"?Z=A*3:g==="RBG"?(R=0,L=A,M=A*2):g==="BGR"&&(L=0,M=A,R=A*2);for(let re=0;re<A;re++,_+=O,x+=O,P+=O,j+=O)T[R++]=(n[_]+m[0])/v[0],T[M++]=(n[P]+m[1])/v[1],T[L++]=(n[x]+m[2])/v[2],Z!==-1&&j!==-1&&(T[Z++]=(n[j]+m[3])/v[3]);return g==="RGBA"?new $e("float32",T,[1,4,f,u]):new $e("float32",T,[1,3,f,u])},Zo=async(n,o)=>{let f=typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement,u=typeof ImageData<"u"&&n instanceof ImageData,d=typeof ImageBitmap<"u"&&n instanceof ImageBitmap,v=typeof n=="string",m,b=o??{},g=()=>{if(typeof document<"u")return document.createElement("canvas");if(typeof OffscreenCanvas<"u")return new OffscreenCanvas(1,1);throw new Error("Canvas is not supported")},A=T=>typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||T instanceof OffscreenCanvas?T.getContext("2d"):null;if(f){let T=g();T.width=n.width,T.height=n.height;let O=A(T);if(O!=null){let _=n.height,P=n.width;if(o!==void 0&&o.resizedHeight!==void 0&&o.resizedWidth!==void 0&&(_=o.resizedHeight,P=o.resizedWidth),o!==void 0){if(b=o,o.tensorFormat!==void 0)throw new Error("Image input config format must be RGBA for HTMLImageElement");b.tensorFormat="RGBA",b.height=_,b.width=P}else b.tensorFormat="RGBA",b.height=_,b.width=P;O.drawImage(n,0,0),m=O.getImageData(0,0,P,_).data}else throw new Error("Can not access image data")}else if(u){let T,O;if(o!==void 0&&o.resizedWidth!==void 0&&o.resizedHeight!==void 0?(T=o.resizedHeight,O=o.resizedWidth):(T=n.height,O=n.width),o!==void 0&&(b=o),b.format="RGBA",b.height=T,b.width=O,o!==void 0){let _=g();_.width=O,_.height=T;let P=A(_);if(P!=null)P.putImageData(n,0,0),m=P.getImageData(0,0,O,T).data;else throw new Error("Can not access image data")}else m=n.data}else if(d){if(o===void 0)throw new Error("Please provide image config with format for Imagebitmap");let T=g();T.width=n.width,T.height=n.height;let O=A(T);if(O!=null){let _=n.height,P=n.width;return O.drawImage(n,0,0,P,_),m=O.getImageData(0,0,P,_).data,b.height=_,b.width=P,qt(m,b)}else throw new Error("Can not access image data")}else{if(v)return new Promise((T,O)=>{let _=g(),P=A(_);if(!n||!P)return O();let x=new Image;x.crossOrigin="Anonymous",x.src=n,x.onload=()=>{_.width=x.width,_.height=x.height,P.drawImage(x,0,0,_.width,_.height);let j=P.getImageData(0,0,_.width,_.height);b.height=_.height,b.width=_.width,T(qt(j.data,b))}});throw new Error("Input data provided is not supported - aborted tensor creation")}if(m!==void 0)return qt(m,b);throw new Error("Input data provided is not supported - aborted tensor creation")},Qo=(n,o)=>{let{width:f,height:u,download:d,dispose:v}=o,m=[1,u,f,4];return new $e({location:"texture",type:"float32",texture:n,dims:m,download:d,dispose:v})},Jo=(n,o)=>{let{dataType:f,dims:u,download:d,dispose:v}=o;return new $e({location:"gpu-buffer",type:f??"float32",gpuBuffer:n,dims:u,download:d,dispose:v})},ea=(n,o)=>{let{dataType:f,dims:u,download:d,dispose:v}=o;return new $e({location:"ml-tensor",type:f??"float32",mlTensor:n,dims:u,download:d,dispose:v})},ra=(n,o,f)=>new $e({location:"cpu-pinned",type:n,data:o,dims:f??[o.length]})}),ws=ne(()=>{"use strict";Cr=new Map([["float32",Float32Array],["uint8",Uint8Array],["int8",Int8Array],["uint16",Uint16Array],["int16",Int16Array],["int32",Int32Array],["bool",Uint8Array],["float64",Float64Array],["uint32",Uint32Array],["int4",Uint8Array],["uint4",Uint8Array]]),dt=new Map([[Float32Array,"float32"],[Uint8Array,"uint8"],[Int8Array,"int8"],[Uint16Array,"uint16"],[Int16Array,"int16"],[Int32Array,"int32"],[Float64Array,"float64"],[Uint32Array,"uint32"]]),Ln=!1,ta=()=>{if(!Ln){Ln=!0;let n=typeof BigInt64Array<"u"&&BigInt64Array.from,o=typeof BigUint64Array<"u"&&BigUint64Array.from,f=globalThis.Float16Array,u=typeof f<"u"&&f.from;n&&(Cr.set("int64",BigInt64Array),dt.set(BigInt64Array,"int64")),o&&(Cr.set("uint64",BigUint64Array),dt.set(BigUint64Array,"uint64")),u?(Cr.set("float16",f),dt.set(f,"float16")):Cr.set("float16",Uint16Array)}}}),vs=ne(()=>{"use strict";Qn(),na=n=>{let o=1;for(let f=0;f<n.length;f++){let u=n[f];if(typeof u!="number"||!Number.isSafeInteger(u))throw new TypeError(`dims[${f}] must be an integer, got: ${u}`);if(u<0)throw new RangeError(`dims[${f}] must be a non-negative integer, got: ${u}`);o*=u}return o},oa=(n,o)=>{switch(n.location){case"cpu":return new $e(n.type,n.data,o);case"cpu-pinned":return new $e({location:"cpu-pinned",data:n.data,type:n.type,dims:o});case"texture":return new $e({location:"texture",texture:n.texture,type:n.type,dims:o});case"gpu-buffer":return new $e({location:"gpu-buffer",gpuBuffer:n.gpuBuffer,type:n.type,dims:o});case"ml-tensor":return new $e({location:"ml-tensor",mlTensor:n.mlTensor,type:n.type,dims:o});default:throw new Error(`tensorReshape: tensor location ${n.location} is not supported`)}}}),Qn=ne(()=>{"use strict";ps(),ms(),ws(),vs(),$e=class{constructor(n,o,f){ta();let u,d;if(typeof n=="object"&&"location"in n)switch(this.dataLocation=n.location,u=n.type,d=n.dims,n.location){case"cpu-pinned":{let m=Cr.get(u);if(!m)throw new TypeError(`unsupported type "${u}" to create tensor from pinned buffer`);if(!(n.data instanceof m))throw new TypeError(`buffer should be of type ${m.name}`);this.cpuData=n.data;break}case"texture":{if(u!=="float32")throw new TypeError(`unsupported type "${u}" to create tensor from texture`);this.gpuTextureData=n.texture,this.downloader=n.download,this.disposer=n.dispose;break}case"gpu-buffer":{if(u!=="float32"&&u!=="float16"&&u!=="int32"&&u!=="int64"&&u!=="uint32"&&u!=="uint8"&&u!=="bool"&&u!=="uint4"&&u!=="int4")throw new TypeError(`unsupported type "${u}" to create tensor from gpu buffer`);this.gpuBufferData=n.gpuBuffer,this.downloader=n.download,this.disposer=n.dispose;break}case"ml-tensor":{if(u!=="float32"&&u!=="float16"&&u!=="int32"&&u!=="int64"&&u!=="uint32"&&u!=="uint64"&&u!=="int8"&&u!=="uint8"&&u!=="bool"&&u!=="uint4"&&u!=="int4")throw new TypeError(`unsupported type "${u}" to create tensor from MLTensor`);this.mlTensorData=n.mlTensor,this.downloader=n.download,this.disposer=n.dispose;break}default:throw new Error(`Tensor constructor: unsupported location '${this.dataLocation}'`)}else{let m,b;if(typeof n=="string")if(u=n,b=f,n==="string"){if(!Array.isArray(o))throw new TypeError("A string tensor's data must be a string array.");m=o}else{let g=Cr.get(n);if(g===void 0)throw new TypeError(`Unsupported tensor type: ${n}.`);if(Array.isArray(o)){if(n==="float16"&&g===Uint16Array||n==="uint4"||n==="int4")throw new TypeError(`Creating a ${n} tensor from number array is not supported. Please use ${g.name} as data.`);n==="uint64"||n==="int64"?m=g.from(o,BigInt):m=g.from(o)}else if(o instanceof g)m=o;else if(o instanceof Uint8ClampedArray)if(n==="uint8")m=Uint8Array.from(o);else throw new TypeError("A Uint8ClampedArray tensor's data must be type of uint8");else if(n==="float16"&&o instanceof Uint16Array&&g!==Uint16Array)m=new globalThis.Float16Array(o.buffer,o.byteOffset,o.length);else throw new TypeError(`A ${u} tensor's data must be type of ${g}`)}else if(b=o,Array.isArray(n)){if(n.length===0)throw new TypeError("Tensor type cannot be inferred from an empty array.");let g=typeof n[0];if(g==="string")u="string",m=n;else if(g==="boolean")u="bool",m=Uint8Array.from(n);else throw new TypeError(`Invalid element type of data array: ${g}.`)}else if(n instanceof Uint8ClampedArray)u="uint8",m=Uint8Array.from(n);else{let g=dt.get(n.constructor);if(g===void 0)throw new TypeError(`Unsupported type for tensor data: ${n.constructor}.`);u=g,m=n}if(b===void 0)b=[m.length];else if(!Array.isArray(b))throw new TypeError("A tensor's dims must be a number array");d=b,this.cpuData=m,this.dataLocation="cpu"}let v=na(d);if(this.cpuData&&v!==this.cpuData.length&&!((u==="uint4"||u==="int4")&&Math.ceil(v/2)===this.cpuData.length))throw new Error(`Tensor's size(${v}) does not match data length(${this.cpuData.length}).`);this.type=u,this.dims=d,this.size=v}static async fromImage(n,o){return Zo(n,o)}static fromTexture(n,o){return Qo(n,o)}static fromGpuBuffer(n,o){return Jo(n,o)}static fromMLTensor(n,o){return ea(n,o)}static fromPinnedBuffer(n,o,f){return ra(n,o,f)}toDataURL(n){return Xo(this,n)}toImageData(n){return Ko(this,n)}get data(){if(this.ensureValid(),!this.cpuData)throw new Error("The data is not on CPU. Use `getData()` to download GPU data to CPU, or use `texture` or `gpuBuffer` property to access the GPU data directly.");return this.cpuData}get location(){return this.dataLocation}get texture(){if(this.ensureValid(),!this.gpuTextureData)throw new Error("The data is not stored as a WebGL texture.");return this.gpuTextureData}get gpuBuffer(){if(this.ensureValid(),!this.gpuBufferData)throw new Error("The data is not stored as a WebGPU buffer.");return this.gpuBufferData}get mlTensor(){if(this.ensureValid(),!this.mlTensorData)throw new Error("The data is not stored as a WebNN MLTensor.");return this.mlTensorData}async getData(n){switch(this.ensureValid(),this.dataLocation){case"cpu":case"cpu-pinned":return this.data;case"texture":case"gpu-buffer":case"ml-tensor":{if(!this.downloader)throw new Error("The current tensor is not created with a specified data downloader.");if(this.isDownloading)throw new Error("The current tensor is being downloaded.");try{this.isDownloading=!0;let o=await this.downloader();return this.downloader=void 0,this.dataLocation="cpu",this.cpuData=o,n&&this.disposer&&(this.disposer(),this.disposer=void 0),o}finally{this.isDownloading=!1}}default:throw new Error(`cannot get data from location: ${this.dataLocation}`)}}dispose(){if(this.isDownloading)throw new Error("The current tensor is being downloaded.");this.disposer&&(this.disposer(),this.disposer=void 0),this.cpuData=void 0,this.gpuTextureData=void 0,this.gpuBufferData=void 0,this.mlTensorData=void 0,this.downloader=void 0,this.isDownloading=void 0,this.dataLocation="none"}ensureValid(){if(this.dataLocation==="none")throw new Error("The tensor is disposed.")}reshape(n){if(this.ensureValid(),this.downloader||this.disposer)throw new Error("Cannot reshape a tensor that owns GPU resource.");return oa(this,n)}}}),aa=ne(()=>{"use strict";Qn(),Ue=$e}),ia=ne(()=>{"use strict";Yo(),qn=(n,o)=>{(typeof He.trace>"u"?!He.wasm.trace:!He.trace)||console.timeStamp(`${n}::ORT::${o}`)},Nn=(n,o)=>{let f=new Error().stack?.split(/\r\n|\r|\n/g)||[],u=!1;for(let d=0;d<f.length;d++){if(u&&!f[d].includes("TRACE_FUNC")){let v=`FUNC_${n}::${f[d].trim().split(" ")[1]}`;o&&(v+=`::${o}`),qn("CPU",v);return}f[d].includes("TRACE_FUNC")&&(u=!0)}},$r=n=>{(typeof He.trace>"u"?!He.wasm.trace:!He.trace)||Nn("BEGIN",n)},zr=n=>{(typeof He.trace>"u"?!He.wasm.trace:!He.trace)||Nn("END",n)}}),ys=ne(()=>{"use strict";Vo(),aa(),ia(),sa=class ua{constructor(o){this.handler=o}async run(o,f,u){$r();let d={},v={};if(typeof o!="object"||o===null||o instanceof Ue||Array.isArray(o))throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");let m=!0;if(typeof f=="object"){if(f===null)throw new TypeError("Unexpected argument[1]: cannot be null.");if(f instanceof Ue)throw new TypeError("'fetches' cannot be a Tensor");if(Array.isArray(f)){if(f.length===0)throw new TypeError("'fetches' cannot be an empty array.");m=!1;for(let A of f){if(typeof A!="string")throw new TypeError("'fetches' must be a string array or an object.");if(this.outputNames.indexOf(A)===-1)throw new RangeError(`'fetches' contains invalid output name: ${A}.`);d[A]=null}if(typeof u=="object"&&u!==null)v=u;else if(typeof u<"u")throw new TypeError("'options' must be an object.")}else{let A=!1,T=Object.getOwnPropertyNames(f);for(let O of this.outputNames)if(T.indexOf(O)!==-1){let _=f[O];(_===null||_ instanceof Ue)&&(A=!0,m=!1,d[O]=_)}if(A){if(typeof u=="object"&&u!==null)v=u;else if(typeof u<"u")throw new TypeError("'options' must be an object.")}else v=f}}else if(typeof f<"u")throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");for(let A of this.inputNames)if(typeof o[A]>"u")throw new Error(`input '${A}' is missing in 'feeds'.`);if(m)for(let A of this.outputNames)d[A]=null;let b=await this.handler.run(o,d,v),g={};for(let A in b)if(Object.hasOwnProperty.call(b,A)){let T=b[A];T instanceof Ue?g[A]=T:g[A]=new Ue(T.type,T.data,T.dims)}return zr(),g}async release(){return this.handler.dispose()}static async create(o,f,u,d){$r();let v,m={};if(typeof o=="string"){if(v=o,typeof f=="object"&&f!==null)m=f;else if(typeof f<"u")throw new TypeError("'options' must be an object.")}else if(o instanceof Uint8Array){if(v=o,typeof f=="object"&&f!==null)m=f;else if(typeof f<"u")throw new TypeError("'options' must be an object.")}else if(o instanceof ArrayBuffer||typeof SharedArrayBuffer<"u"&&o instanceof SharedArrayBuffer){let T=o,O=0,_=o.byteLength;if(typeof f=="object"&&f!==null)m=f;else if(typeof f=="number"){if(O=f,!Number.isSafeInteger(O))throw new RangeError("'byteOffset' must be an integer.");if(O<0||O>=T.byteLength)throw new RangeError(`'byteOffset' is out of range [0, ${T.byteLength}).`);if(_=o.byteLength-O,typeof u=="number"){if(_=u,!Number.isSafeInteger(_))throw new RangeError("'byteLength' must be an integer.");if(_<=0||O+_>T.byteLength)throw new RangeError(`'byteLength' is out of range (0, ${T.byteLength-O}].`);if(typeof d=="object"&&d!==null)m=d;else if(typeof d<"u")throw new TypeError("'options' must be an object.")}else if(typeof u<"u")throw new TypeError("'byteLength' must be a number.")}else if(typeof f<"u")throw new TypeError("'options' must be an object.");v=new Uint8Array(T,O,_)}else throw new TypeError("Unexpected argument[0]: must be 'path' or 'buffer'.");let[b,g]=await Go(m),A=await b.createInferenceSessionHandler(v,g);return zr(),new ua(A)}startProfiling(){this.handler.startProfiling()}endProfiling(){this.handler.endProfiling()}get inputNames(){return this.handler.inputNames}get outputNames(){return this.handler.outputNames}}}),gs=ne(()=>{"use strict";ys(),rn=sa}),bs=ne(()=>{"use strict"}),Es=ne(()=>{"use strict"}),_s=ne(()=>{"use strict"}),ks=ne(()=>{"use strict"}),As={};Zn(As,{InferenceSession:()=>rn,TRACE:()=>qn,TRACE_FUNC_BEGIN:()=>$r,TRACE_FUNC_END:()=>zr,Tensor:()=>Ue,env:()=>ue,registerBackend:()=>Qt});Wr=ne(()=>{"use strict";cs(),hs(),gs(),aa(),bs(),Es(),ia(),_s(),ks()}),Jn=ne(()=>{"use strict"}),la={};Zn(la,{default:()=>fa});Ts=ne(()=>{"use strict";Ea(),Hr(),ro(),Fn="ort-wasm-proxy-worker",Dn=globalThis.self?.name===Fn,Dn&&(self.onmessage=n=>{let{type:o,in:f}=n.data;try{switch(o){case"init-wasm":to(f.wasm).then(()=>{so(f).then(()=>{postMessage({type:o})},u=>{postMessage({type:o,err:u})})},u=>{postMessage({type:o,err:u})});break;case"init-ep":{let{epName:u,env:d}=f;uo(d,u).then(()=>{postMessage({type:o})},v=>{postMessage({type:o,err:v})});break}case"copy-from":{let{buffer:u}=f,d=en(u);postMessage({type:o,out:d});break}case"create":{let{model:u,options:d}=f;lo(u,d).then(v=>{postMessage({type:o,out:v})},v=>{postMessage({type:o,err:v})});break}case"release":fo(f),postMessage({type:o});break;case"run":{let{sessionId:u,inputIndices:d,inputs:v,outputIndices:m,options:b}=f;co(u,d,v,m,new Array(m.length).fill(null),b).then(g=>{g.some(A=>A[3]!=="cpu")?postMessage({type:o,err:"Proxy does not support non-cpu tensor location."}):postMessage({type:o,out:g},po([...v,...g]))},g=>{postMessage({type:o,err:g})});break}case"end-profiling":ho(f),postMessage({type:o});break;default:}}catch(u){postMessage({type:o,err:u})}}),fa=Dn?null:n=>new Worker(n??je,{type:"module",name:Fn})}),ro=ne(()=>{"use strict";Jn(),In=typeof location>"u"?void 0:location.origin,Ro=()=>self.location.href?.startsWith("file:")?new URL(new URL("ort.wasm.bundle.min.mjs",self.location.href).href,In).href:self.location.href,je=Ro(),eo=()=>{if(je&&!je.startsWith("blob:"))return je.substring(0,je.lastIndexOf("/")+1)},Yt=(n,o)=>{try{let f=o??je;return(f?new URL(n,f):new URL(n)).origin===In}catch{return!1}},Mo=(n,o)=>{let f=o??je;try{return(f?new URL(n,f):new URL(n)).href}catch{return}},Uo=(n,o)=>`${o??"./"}${n}`,Bn=async n=>{let o=await(await fetch(n,{credentials:"same-origin"})).blob();return URL.createObjectURL(o)},xo=async n=>(await import(n)).default,jn=(Ts(),Ho(la)).default,ca=async()=>{if(!je)throw new Error("Failed to load proxy worker: cannot determine the script source URL.");if(Yt(je))return[void 0,jn()];let n=await Bn(je);return[n,jn(n)]},$n=Oo,da=async(n,o,f)=>{if(!n&&!o&&$n&&je&&Yt(je))return[void 0,$n];{let u="ort-wasm-simd-threaded.mjs",d=n??Mo(u,o),v=f&&d&&!Yt(d,o),m=v?await Bn(d):d??Uo(u,o);return[v?m:void 0,await xo(m)]}}}),Hr=ne(()=>{"use strict";ro(),Xt=!1,lt=!1,Wn=!1,Lo=()=>{if(typeof SharedArrayBuffer>"u")return!1;try{return typeof MessageChannel<"u"&&new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11]))}catch{return!1}},No=()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,30,1,28,0,65,0,253,15,253,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,253,186,1,26,11]))}catch{return!1}},to=async n=>{if(Xt)return Promise.resolve();if(lt)throw new Error("multiple calls to 'initializeWebAssembly()' detected.");if(Wn)throw new Error("previous call to 'initializeWebAssembly()' failed.");lt=!0;let o=n.initTimeout,f=n.numThreads;if(!No())throw new Error("WebAssembly SIMD is not supported in the current environment.");let u=Lo();f>1&&!u&&(typeof self<"u"&&!self.crossOriginIsolated&&console.warn("env.wasm.numThreads is set to "+f+", but this will not work unless you enable crossOriginIsolated mode. See https://web.dev/cross-origin-isolation-guide/ for more info."),console.warn("WebAssembly multi-threading is not supported in the current environment. Falling back to single-threading."),n.numThreads=f=1);let d=n.wasmPaths,v=typeof d=="string"?d:void 0,m=d?.mjs,b=m?.href??m,g=d?.wasm,A=g?.href??g,T=n.wasmBinary,[O,_]=await da(b,v,f>1),P=!1,x=[];if(o>0&&x.push(new Promise(j=>{setTimeout(()=>{P=!0,j()},o)})),x.push(new Promise((j,R)=>{let M={numThreads:f};if(T)M.wasmBinary=T;else if(A||v)M.locateFile=L=>A??v+L;else if(b&&b.indexOf("blob:")!==0)M.locateFile=L=>new URL(L,b).href;else if(O){let L=eo();L&&(M.locateFile=Z=>L+Z)}_(M).then(L=>{lt=!1,Xt=!0,zn=L,j(),O&&URL.revokeObjectURL(O)},L=>{lt=!1,Wn=!0,R(L)})})),await Promise.race(x),P)throw new Error(`WebAssembly backend initializing failed due to timeout: ${o}ms`)},Oe=()=>{if(Xt&&zn)return zn;throw new Error("WebAssembly is not initialized yet.")}}),no=ne(()=>{"use strict";Hr(),ke=(n,o)=>{let f=Oe(),u=f.lengthBytesUTF8(n)+1,d=f._malloc(u);return f.stringToUTF8(n,d,u),o.push(d),d},Jt=(n,o,f,u)=>{if(typeof n=="object"&&n!==null){if(f.has(n))throw new Error("Circular reference in options");f.add(n)}Object.entries(n).forEach(([d,v])=>{let m=o?o+d:d;if(typeof v=="object")Jt(v,m+".",f,u);else if(typeof v=="string"||typeof v=="number")u(m,v.toString());else if(typeof v=="boolean")u(m,v?"1":"0");else throw new Error(`Can't handle extra config type: ${typeof v}`)})},ie=n=>{let o=Oe(),f=o.stackSave();try{let u=o.PTR_SIZE,d=o.stackAlloc(2*u);o._OrtGetLastError(d,d+u);let v=Number(o.getValue(d,u===4?"i32":"i64")),m=o.getValue(d+u,"*"),b=m?o.UTF8ToString(m):"";throw new Error(`${n} ERROR_CODE: ${v}, ERROR_MESSAGE: ${b}`)}finally{o.stackRestore(f)}}}),Ss=ne(()=>{"use strict";Hr(),no(),ha=n=>{let o=Oe(),f=0,u=[],d=n||{};try{if(n?.logSeverityLevel===void 0)d.logSeverityLevel=2;else if(typeof n.logSeverityLevel!="number"||!Number.isInteger(n.logSeverityLevel)||n.logSeverityLevel<0||n.logSeverityLevel>4)throw new Error(`log serverity level is not valid: ${n.logSeverityLevel}`);if(n?.logVerbosityLevel===void 0)d.logVerbosityLevel=0;else if(typeof n.logVerbosityLevel!="number"||!Number.isInteger(n.logVerbosityLevel))throw new Error(`log verbosity level is not valid: ${n.logVerbosityLevel}`);n?.terminate===void 0&&(d.terminate=!1);let v=0;return n?.tag!==void 0&&(v=ke(n.tag,u)),f=o._OrtCreateRunOptions(d.logSeverityLevel,d.logVerbosityLevel,!!d.terminate,v),f===0&&ie("Can't create run options."),n?.extra!==void 0&&Jt(n.extra,"",new WeakSet,(m,b)=>{let g=ke(m,u),A=ke(b,u);o._OrtAddRunConfigEntry(f,g,A)!==0&&ie(`Can't set a run config entry: ${m} - ${b}.`)}),[f,u]}catch(v){throw f!==0&&o._OrtReleaseRunOptions(f),u.forEach(m=>o._free(m)),v}}}),Os=ne(()=>{"use strict";Hr(),no(),Fo=n=>{switch(n){case"disabled":return 0;case"basic":return 1;case"extended":return 2;case"all":return 99;default:throw new Error(`unsupported graph optimization level: ${n}`)}},Do=n=>{switch(n){case"sequential":return 0;case"parallel":return 1;default:throw new Error(`unsupported execution mode: ${n}`)}},Io=n=>{n.extra||(n.extra={}),n.extra.session||(n.extra.session={});let o=n.extra.session;o.use_ort_model_bytes_directly||(o.use_ort_model_bytes_directly="1"),n.executionProviders&&n.executionProviders.some(f=>(typeof f=="string"?f:f.name)==="webgpu")&&(n.enableMemPattern=!1)},Bo=(n,o,f)=>{for(let u of o){let d=typeof u=="string"?u:u.name;switch(d){case"webnn":if(d="WEBNN",typeof u!="string"){let m=u?.deviceType;if(m){let b=ke("deviceType",f),g=ke(m,f);Oe()._OrtAddSessionConfigEntry(n,b,g)!==0&&ie(`Can't set a session config entry: 'deviceType' - ${m}.`)}}break;case"webgpu":if(d="JS",typeof u!="string"){let m=u;if(m?.preferredLayout){if(m.preferredLayout!=="NCHW"&&m.preferredLayout!=="NHWC")throw new Error(`preferredLayout must be either 'NCHW' or 'NHWC': ${m.preferredLayout}`);let b=ke("preferredLayout",f),g=ke(m.preferredLayout,f);Oe()._OrtAddSessionConfigEntry(n,b,g)!==0&&ie(`Can't set a session config entry: 'preferredLayout' - ${m.preferredLayout}.`)}}break;case"wasm":case"cpu":continue;default:throw new Error(`not supported execution provider: ${d}`)}let v=ke(d,f);Oe()._OrtAppendExecutionProvider(n,v)!==0&&ie(`Can't append execution provider: ${d}.`)}},pa=n=>{let o=Oe(),f=0,u=[],d=n||{};Io(d);try{let v=Fo(d.graphOptimizationLevel??"all"),m=Do(d.executionMode??"sequential"),b=typeof d.logId=="string"?ke(d.logId,u):0,g=d.logSeverityLevel??2;if(!Number.isInteger(g)||g<0||g>4)throw new Error(`log serverity level is not valid: ${g}`);let A=d.logVerbosityLevel??0;if(!Number.isInteger(A)||A<0||A>4)throw new Error(`log verbosity level is not valid: ${A}`);let T=typeof d.optimizedModelFilePath=="string"?ke(d.optimizedModelFilePath,u):0;if(f=o._OrtCreateSessionOptions(v,!!d.enableCpuMemArena,!!d.enableMemPattern,m,!!d.enableProfiling,0,b,g,A,T),f===0&&ie("Can't create session options."),d.executionProviders&&Bo(f,d.executionProviders,u),d.enableGraphCapture!==void 0){if(typeof d.enableGraphCapture!="boolean")throw new Error(`enableGraphCapture must be a boolean value: ${d.enableGraphCapture}`);let O=ke("enableGraphCapture",u),_=ke(d.enableGraphCapture.toString(),u);o._OrtAddSessionConfigEntry(f,O,_)!==0&&ie(`Can't set a session config entry: 'enableGraphCapture' - ${d.enableGraphCapture}.`)}if(d.freeDimensionOverrides)for(let[O,_]of Object.entries(d.freeDimensionOverrides)){if(typeof O!="string")throw new Error(`free dimension override name must be a string: ${O}`);if(typeof _!="number"||!Number.isInteger(_)||_<0)throw new Error(`free dimension override value must be a non-negative integer: ${_}`);let P=ke(O,u);o._OrtAddFreeDimensionOverride(f,P,_)!==0&&ie(`Can't set a free dimension override: ${O} - ${_}.`)}return d.extra!==void 0&&Jt(d.extra,"",new WeakSet,(O,_)=>{let P=ke(O,u),x=ke(_,u);o._OrtAddSessionConfigEntry(f,P,x)!==0&&ie(`Can't set a session config entry: ${O} - ${_}.`)}),[f,u]}catch(v){throw f!==0&&o._OrtReleaseSessionOptions(f)!==0&&ie("Can't release session options."),u.forEach(m=>o._free(m)),v}}}),ga=ne(()=>{"use strict";Br=n=>{switch(n){case"int8":return 3;case"uint8":return 2;case"bool":return 9;case"int16":return 5;case"uint16":return 4;case"int32":return 6;case"uint32":return 12;case"float16":return 10;case"float32":return 1;case"float64":return 11;case"string":return 8;case"int64":return 7;case"uint64":return 13;case"int4":return 22;case"uint4":return 21;default:throw new Error(`unsupported data type: ${n}`)}},ma=n=>{switch(n){case 3:return"int8";case 2:return"uint8";case 9:return"bool";case 5:return"int16";case 4:return"uint16";case 6:return"int32";case 12:return"uint32";case 10:return"float16";case 1:return"float32";case 11:return"float64";case 8:return"string";case 7:return"int64";case 13:return"uint64";case 22:return"int4";case 21:return"uint4";default:throw new Error(`unsupported data type: ${n}`)}},jr=(n,o)=>{let f=[-1,4,1,1,2,2,4,8,-1,1,2,8,4,8,-1,-1,-1,-1,-1,-1,-1,.5,.5][n],u=typeof o=="number"?o:o.reduce((d,v)=>d*v,1);return f>0?Math.ceil(u*f):void 0},wa=n=>{switch(n){case"float16":return typeof Float16Array<"u"&&Float16Array.from?Float16Array:Uint16Array;case"float32":return Float32Array;case"uint8":return Uint8Array;case"int8":return Int8Array;case"uint16":return Uint16Array;case"int16":return Int16Array;case"int32":return Int32Array;case"bool":return Uint8Array;case"float64":return Float64Array;case"uint32":return Uint32Array;case"int64":return BigInt64Array;case"uint64":return BigUint64Array;default:throw new Error(`unsupported type: ${n}`)}},va=n=>{switch(n){case"verbose":return 0;case"info":return 1;case"warning":return 2;case"error":return 3;case"fatal":return 4;default:throw new Error(`unsupported logging level: ${n}`)}},oo=n=>n==="float32"||n==="float16"||n==="int32"||n==="int64"||n==="uint32"||n==="uint8"||n==="bool"||n==="uint4"||n==="int4",ao=n=>n==="float32"||n==="float16"||n==="int32"||n==="int64"||n==="uint32"||n==="uint64"||n==="int8"||n==="uint8"||n==="bool"||n==="uint4"||n==="int4",ya=n=>{switch(n){case"none":return 0;case"cpu":return 1;case"cpu-pinned":return 2;case"texture":return 3;case"gpu-buffer":return 4;case"ml-tensor":return 5;default:throw new Error(`unsupported data location: ${n}`)}}}),ba=ne(()=>{"use strict";Jn(),io=async n=>{if(typeof n=="string"){let o=await fetch(n);if(!o.ok)throw new Error(`failed to load external data file: ${n}`);let f=o.headers.get("Content-Length"),u=f?parseInt(f,10):0;if(u<1073741824)return new Uint8Array(await o.arrayBuffer());{if(!o.body)throw new Error(`failed to load external data file: ${n}, no response body.`);let d=o.body.getReader(),v;try{v=new ArrayBuffer(u)}catch(b){if(b instanceof RangeError){let g=Math.ceil(u/65536);v=new WebAssembly.Memory({initial:g,maximum:g}).buffer}else throw b}let m=0;for(;;){let{done:b,value:g}=await d.read();if(b)break;let A=g.byteLength;new Uint8Array(v,m,A).set(g),m+=A}return new Uint8Array(v,0,u)}}else return n instanceof Blob?new Uint8Array(await n.arrayBuffer()):n instanceof Uint8Array?n:new Uint8Array(n)}}),Ea=ne(()=>{"use strict";Ss(),Os(),ga(),Hr(),no(),ba(),jo=(n,o)=>{Oe()._OrtInit(n,o)!==0&&ie("Can't initialize onnxruntime.")},so=async n=>{jo(n.wasm.numThreads,va(n.logLevel))},uo=async(n,o)=>{},Tr=new Map,$o=n=>{let o=Oe(),f=o.stackSave();try{let u=o.PTR_SIZE,d=o.stackAlloc(2*u);o._OrtGetInputOutputCount(n,d,d+u)!==0&&ie("Can't get session input/output count.");let v=u===4?"i32":"i64";return[Number(o.getValue(d,v)),Number(o.getValue(d+u,v))]}finally{o.stackRestore(f)}},en=n=>{let o=Oe(),f=o._malloc(n.byteLength);if(f===0)throw new Error(`Can't create a session. failed to allocate a buffer of size ${n.byteLength}.`);return o.HEAPU8.set(n,f),[f,n.byteLength]},lo=async(n,o)=>{let f,u,d=Oe();Array.isArray(n)?[f,u]=n:n.buffer===d.HEAPU8.buffer?[f,u]=[n.byteOffset,n.byteLength]:[f,u]=en(n);let v=0,m=0,b=0,g=[],A=[],T=[];try{if([m,g]=pa(o),o?.externalData&&d.mountExternalData){let M=[];for(let L of o.externalData){let Z=typeof L=="string"?L:L.path;M.push(io(typeof L=="string"?L:L.data).then(re=>{d.mountExternalData(Z,re)}))}await Promise.all(M)}for(let M of o?.executionProviders??[])if((typeof M=="string"?M:M.name)==="webnn"){if(d.shouldTransferToMLTensor=!1,typeof M!="string"){let L=M,Z=L?.context,re=L?.gpuDevice,ve=L?.deviceType,xe=L?.powerPreference;Z?d.currentContext=Z:re?d.currentContext=await d.jsepCreateMLContext(re):d.currentContext=await d.jsepCreateMLContext({deviceType:ve,powerPreference:xe})}else d.currentContext=await d.jsepCreateMLContext();break}v=await d._OrtCreateSession(f,u,m),v===0&&ie("Can't create a session."),d.jsepOnCreateSession?.(),d.currentContext&&(d.jsepRegisterMLContext(v,d.currentContext),d.currentContext=void 0,d.shouldTransferToMLTensor=!0);let[O,_]=$o(v),P=!!o?.enableGraphCapture,x=[],j=[],R=[];for(let M=0;M<O;M++){let L=d._OrtGetInputName(v,M);L===0&&ie("Can't get an input name."),A.push(L),x.push(d.UTF8ToString(L))}for(let M=0;M<_;M++){let L=d._OrtGetOutputName(v,M);L===0&&ie("Can't get an output name."),T.push(L);let Z=d.UTF8ToString(L);j.push(Z)}return Tr.set(v,[v,A,T,null,P,!1]),[v,x,j]}catch(O){throw A.forEach(_=>d._OrtFree(_)),T.forEach(_=>d._OrtFree(_)),b!==0&&d._OrtReleaseBinding(b)!==0&&ie("Can't release IO binding."),v!==0&&d._OrtReleaseSession(v)!==0&&ie("Can't release session."),O}finally{d._free(f),m!==0&&d._OrtReleaseSessionOptions(m)!==0&&ie("Can't release session options."),g.forEach(O=>d._free(O)),d.unmountExternalData?.()}},fo=n=>{let o=Oe(),f=Tr.get(n);if(!f)throw new Error(`cannot release session. invalid session id: ${n}`);let[u,d,v,m,b]=f;m&&(b&&o._OrtClearBoundOutputs(m.handle)!==0&&ie("Can't clear bound outputs."),o._OrtReleaseBinding(m.handle)!==0&&ie("Can't release IO binding.")),o.jsepOnReleaseSession?.(n),d.forEach(g=>o._OrtFree(g)),v.forEach(g=>o._OrtFree(g)),o._OrtReleaseSession(u)!==0&&ie("Can't release session."),Tr.delete(n)},Hn=async(n,o,f,u,d,v=!1)=>{if(!n){o.push(0);return}let m=Oe(),b=m.PTR_SIZE,g=n[0],A=n[1],T=n[3],O=T,_,P;if(g==="string"&&(T==="gpu-buffer"||T==="ml-tensor"))throw new Error("String tensor is not supported on GPU.");if(v&&T!=="gpu-buffer")throw new Error(`External buffer must be provided for input/output index ${d} when enableGraphCapture is true.`);if(T==="gpu-buffer"){let R=n[2].gpuBuffer;P=jr(Br(g),A);let M=m.jsepRegisterBuffer;if(!M)throw new Error('Tensor location "gpu-buffer" is not supported without using WebGPU.');_=M(u,d,R,P)}else if(T==="ml-tensor"){let R=n[2].mlTensor;P=jr(Br(g),A);let M=m.jsepRegisterMLTensor;if(!M)throw new Error('Tensor location "ml-tensor" is not supported without using WebNN.');_=M(u,R,Br(g),A)}else{let R=n[2];if(Array.isArray(R)){P=b*R.length,_=m._malloc(P),f.push(_);for(let M=0;M<R.length;M++){if(typeof R[M]!="string")throw new TypeError(`tensor data at index ${M} is not a string`);m.setValue(_+M*b,ke(R[M],f),"*")}}else{let M=m.jsepIsGraphInput;if(g!=="string"&&M){let L=m._OrtGetInputName(u,d),Z=m.UTF8ToString(L);if(M(u,Z)){let re=Br(g);P=jr(re,A),O="ml-tensor";let ve=m.jsepCreateTemporaryTensor,xe=m.jsepUploadTensor;if(!ve||!xe)throw new Error('Tensor location "ml-tensor" is not supported without using WebNN.');let Ce=await ve(u,re,A);xe(Ce,new Uint8Array(R.buffer,R.byteOffset,R.byteLength)),_=Ce}else P=R.byteLength,_=m._malloc(P),f.push(_),m.HEAPU8.set(new Uint8Array(R.buffer,R.byteOffset,P),_)}else P=R.byteLength,_=m._malloc(P),f.push(_),m.HEAPU8.set(new Uint8Array(R.buffer,R.byteOffset,P),_)}}let x=m.stackSave(),j=m.stackAlloc(4*A.length);try{A.forEach((M,L)=>m.setValue(j+L*b,M,b===4?"i32":"i64"));let R=m._OrtCreateTensor(Br(g),_,P,j,A.length,ya(O));R===0&&ie(`Can't create tensor for input/output. session=${u}, index=${d}.`),o.push(R)}finally{m.stackRestore(x)}},co=async(n,o,f,u,d,v)=>{let m=Oe(),b=m.PTR_SIZE,g=Tr.get(n);if(!g)throw new Error(`cannot run inference. invalid session id: ${n}`);let A=g[0],T=g[1],O=g[2],_=g[3],P=g[4],x=g[5],j=o.length,R=u.length,M=0,L=[],Z=[],re=[],ve=[],xe=m.stackSave(),Ce=m.stackAlloc(j*b),Ze=m.stackAlloc(j*b),le=m.stackAlloc(R*b),ze=m.stackAlloc(R*b);try{[M,L]=ha(v);for(let W=0;W<j;W++)await Hn(f[W],Z,ve,n,o[W],P);for(let W=0;W<R;W++)await Hn(d[W],re,ve,n,j+u[W],P);for(let W=0;W<j;W++)m.setValue(Ce+W*b,Z[W],"*"),m.setValue(Ze+W*b,T[o[W]],"*");for(let W=0;W<R;W++)m.setValue(le+W*b,re[W],"*"),m.setValue(ze+W*b,O[u[W]],"*");m.jsepOnRunStart?.(A);let oe;oe=await m._OrtRun(A,Ze,Ce,j,ze,R,le,M),oe!==0&&ie("failed to call OrtRun().");let Ve=[];for(let W=0;W<R;W++){let Pe=Number(m.getValue(le+W*b,"*"));if(Pe===re[W]){Ve.push(d[W]);continue}let Le=m.stackSave(),Ne=m.stackAlloc(4*b),fr=!1,ye,Ae=0;try{m._OrtGetTensorData(Pe,Ne,Ne+b,Ne+2*b,Ne+3*b)!==0&&ie(`Can't access output tensor data on index ${W}.`);let cr=b===4?"i32":"i64",be=Number(m.getValue(Ne,cr));Ae=m.getValue(Ne+b,"*");let gr=m.getValue(Ne+b*2,"*"),ce=Number(m.getValue(Ne+b*3,cr)),de=[];for(let I=0;I<ce;I++)de.push(Number(m.getValue(gr+I*b,cr)));m._OrtFree(gr)!==0&&ie("Can't free memory for tensor dims.");let Ee=de.reduce((I,Q)=>I*Q,1);ye=ma(be);let Qe=_?.outputPreferredLocations[u[W]];if(ye==="string"){if(Qe==="gpu-buffer"||Qe==="ml-tensor")throw new Error("String tensor is not supported on GPU.");let I=[];for(let Q=0;Q<Ee;Q++){let Je=m.getValue(Ae+Q*b,"*"),he=m.getValue(Ae+(Q+1)*b,"*"),tr=Q===Ee-1?void 0:he-Je;I.push(m.UTF8ToString(Je,tr))}Ve.push([ye,de,I,"cpu"])}else if(Qe==="gpu-buffer"&&Ee>0){let I=m.jsepGetBuffer;if(!I)throw new Error('preferredLocation "gpu-buffer" is not supported without using WebGPU.');let Q=I(Ae),Je=jr(be,Ee);if(Je===void 0||!oo(ye))throw new Error(`Unsupported data type: ${ye}`);fr=!0,Ve.push([ye,de,{gpuBuffer:Q,download:m.jsepCreateDownloader(Q,Je,ye),dispose:()=>{m._OrtReleaseTensor(Pe)!==0&&ie("Can't release tensor.")}},"gpu-buffer"])}else if(Qe==="ml-tensor"&&Ee>0){let I=m.jsepEnsureTensor;if(!I)throw new Error('preferredLocation "ml-tensor" is not supported without using WebNN.');if(jr(be,Ee)===void 0||!ao(ye))throw new Error(`Unsupported data type: ${ye}`);let Q=await I(n,Ae,be,de,!1);fr=!0,Ve.push([ye,de,{mlTensor:Q,download:m.jsepCreateMLTensorDownloader(Ae,ye),dispose:()=>{m.jsepReleaseTensorId(Ae),m._OrtReleaseTensor(Pe)}},"ml-tensor"])}else{let I=wa(ye),Q=new I(Ee);new Uint8Array(Q.buffer,Q.byteOffset,Q.byteLength).set(m.HEAPU8.subarray(Ae,Ae+Q.byteLength)),Ve.push([ye,de,Q,"cpu"])}}finally{m.stackRestore(Le),ye==="string"&&Ae&&m._free(Ae),fr||m._OrtReleaseTensor(Pe),m.jsepOnRunEnd?.(A)}}return _&&!P&&(m._OrtClearBoundOutputs(_.handle)!==0&&ie("Can't clear bound outputs."),Tr.set(n,[A,T,O,_,P,!1])),Ve}finally{m.stackRestore(xe),Z.forEach(oe=>m._OrtReleaseTensor(oe)),re.forEach(oe=>m._OrtReleaseTensor(oe)),ve.forEach(oe=>m._free(oe)),M!==0&&m._OrtReleaseRunOptions(M),L.forEach(oe=>m._free(oe))}},ho=n=>{let o=Oe(),f=Tr.get(n);if(!f)throw new Error("invalid session id");let u=f[0],d=o._OrtEndProfiling(u);d===0&&ie("Can't get an profile file name."),o._OrtFree(d)},po=n=>{let o=[];for(let f of n){let u=f[2];!Array.isArray(u)&&"buffer"in u&&o.push(u.buffer)}return o}}),Pa=ne(()=>{"use strict";Wr(),Ea(),Hr(),ro(),yr=()=>!!ue.wasm.proxy&&typeof document<"u",Ir=!1,ft=!1,ct=!1,Zt=new Map,Sr=(n,o)=>{let f=Zt.get(n);f?f.push(o):Zt.set(n,[o])},Or=()=>{if(Ir||!ft||ct||!We)throw new Error("worker not ready")},zo=n=>{switch(n.data.type){case"init-wasm":Ir=!1,n.data.err?(ct=!0,Gn[1](n.data.err)):(ft=!0,Gn[0]()),Kt&&(URL.revokeObjectURL(Kt),Kt=void 0);break;case"init-ep":case"copy-from":case"create":case"release":case"run":case"end-profiling":{let o=Zt.get(n.data.type);n.data.err?o.shift()[1](n.data.err):o.shift()[0](n.data.out);break}default:}},_a=async()=>{if(!ft){if(Ir)throw new Error("multiple calls to 'initWasm()' detected.");if(ct)throw new Error("previous call to 'initWasm()' failed.");if(Ir=!0,yr())return new Promise((n,o)=>{We?.terminate(),ca().then(([f,u])=>{try{We=u,We.onerror=v=>o(v),We.onmessage=zo,Gn=[n,o];let d={type:"init-wasm",in:ue};if(!d.in.wasm.wasmPaths&&f){let v=eo();v&&(d.in.wasm.wasmPaths=v)}We.postMessage(d),Kt=f}catch(d){o(d)}},o)});try{await to(ue.wasm),await so(ue),ft=!0}catch(n){throw ct=!0,n}finally{Ir=!1}}},ka=async n=>{if(yr())return Or(),new Promise((o,f)=>{Sr("init-ep",[o,f]);let u={type:"init-ep",in:{epName:n,env:ue}};We.postMessage(u)});await uo(ue,n)},Aa=async n=>yr()?(Or(),new Promise((o,f)=>{Sr("copy-from",[o,f]);let u={type:"copy-from",in:{buffer:n}};We.postMessage(u,[n.buffer])})):en(n),Ta=async(n,o)=>{if(yr()){if(o?.preferredOutputLocation)throw new Error('session option "preferredOutputLocation" is not supported for proxy.');return Or(),new Promise((f,u)=>{Sr("create",[f,u]);let d={type:"create",in:{model:n,options:{...o}}},v=[];n instanceof Uint8Array&&v.push(n.buffer),We.postMessage(d,v)})}else return lo(n,o)},Sa=async n=>{if(yr())return Or(),new Promise((o,f)=>{Sr("release",[o,f]);let u={type:"release",in:n};We.postMessage(u)});fo(n)},Oa=async(n,o,f,u,d,v)=>{if(yr()){if(f.some(m=>m[3]!=="cpu"))throw new Error("input tensor on GPU is not supported for proxy.");if(d.some(m=>m))throw new Error("pre-allocated output tensor is not supported for proxy.");return Or(),new Promise((m,b)=>{Sr("run",[m,b]);let g=f,A={type:"run",in:{sessionId:n,inputIndices:o,inputs:g,outputIndices:u,options:v}};We.postMessage(A,po(g))})}else return co(n,o,f,u,d,v)},Ca=async n=>{if(yr())return Or(),new Promise((o,f)=>{Sr("end-profiling",[o,f]);let u={type:"end-profiling",in:n};We.postMessage(u)});ho(n)}}),Cs=ne(()=>{"use strict";Wr(),Pa(),ga(),Jn(),ba(),Vn=(n,o)=>{switch(n.location){case"cpu":return[n.type,n.dims,n.data,"cpu"];case"gpu-buffer":return[n.type,n.dims,{gpuBuffer:n.gpuBuffer},"gpu-buffer"];case"ml-tensor":return[n.type,n.dims,{mlTensor:n.mlTensor},"ml-tensor"];default:throw new Error(`invalid data location: ${n.location} for ${o()}`)}},Wo=n=>{switch(n[3]){case"cpu":return new Ue(n[0],n[2],n[1]);case"gpu-buffer":{let o=n[0];if(!oo(o))throw new Error(`not supported data type: ${o} for deserializing GPU tensor`);let{gpuBuffer:f,download:u,dispose:d}=n[2];return Ue.fromGpuBuffer(f,{dataType:o,dims:n[1],download:u,dispose:d})}case"ml-tensor":{let o=n[0];if(!ao(o))throw new Error(`not supported data type: ${o} for deserializing MLTensor tensor`);let{mlTensor:f,download:u,dispose:d}=n[2];return Ue.fromMLTensor(f,{dataType:o,dims:n[1],download:u,dispose:d})}default:throw new Error(`invalid data location: ${n[3]}`)}},Ra=class{async fetchModelAndCopyToWasmMemory(n){return Aa(await io(n))}async loadModel(n,o){$r();let f;typeof n=="string"?f=await this.fetchModelAndCopyToWasmMemory(n):f=n,[this.sessionId,this.inputNames,this.outputNames]=await Ta(f,o),zr()}async dispose(){return Sa(this.sessionId)}async run(n,o,f){$r();let u=[],d=[];Object.entries(n).forEach(O=>{let _=O[0],P=O[1],x=this.inputNames.indexOf(_);if(x===-1)throw new Error(`invalid input '${_}'`);u.push(P),d.push(x)});let v=[],m=[];Object.entries(o).forEach(O=>{let _=O[0],P=O[1],x=this.outputNames.indexOf(_);if(x===-1)throw new Error(`invalid output '${_}'`);v.push(P),m.push(x)});let b=u.map((O,_)=>Vn(O,()=>`input "${this.inputNames[d[_]]}"`)),g=v.map((O,_)=>O?Vn(O,()=>`output "${this.outputNames[m[_]]}"`):null),A=await Oa(this.sessionId,d,b,m,g,f),T={};for(let O=0;O<A.length;O++)T[this.outputNames[m[O]]]=v[O]??Wo(A[O]);return zr(),T}startProfiling(){}endProfiling(){Ca(this.sessionId)}}}),Ma={};Zn(Ma,{OnnxruntimeWebAssemblyBackend:()=>Xn,initializeFlags:()=>Yn,wasmBackend:()=>Ua});Ps=ne(()=>{"use strict";Wr(),Pa(),Cs(),Yn=()=>{if((typeof ue.wasm.initTimeout!="number"||ue.wasm.initTimeout<0)&&(ue.wasm.initTimeout=0),ue.wasm.simd===!1&&console.warn('Deprecated property "env.wasm.simd" is set to false. non-SIMD build is no longer provided, and this setting will be ignored.'),typeof ue.wasm.proxy!="boolean"&&(ue.wasm.proxy=!1),typeof ue.wasm.trace!="boolean"&&(ue.wasm.trace=!1),typeof ue.wasm.numThreads!="number"||!Number.isInteger(ue.wasm.numThreads)||ue.wasm.numThreads<=0)if(typeof self<"u"&&!self.crossOriginIsolated)ue.wasm.numThreads=1;else{let n=typeof navigator>"u"?ls("node:os").cpus().length:navigator.hardwareConcurrency;ue.wasm.numThreads=Math.min(4,Math.ceil((n||1)/2))}},Xn=class{async init(n){Yn(),await _a(),await ka(n)}async createInferenceSessionHandler(n,o){let f=new Ra;return await f.loadModel(n,o),Promise.resolve(f)}},Ua=new Xn});Wr();Wr();Wr();Rs="1.21.0";{let n=(Ps(),Ho(Ma)).wasmBackend;Qt("cpu",n,10),Qt("wasm",n,10)}Object.defineProperty(ue.versions,"web",{value:Rs,enumerable:!0})});async function Us(n={}){var o=n,f=!!globalThis.window,u=!!globalThis.WorkerGlobalScope,d=globalThis.process?.versions?.node&&globalThis.process?.type!="renderer";if(d){let{createRequire:e}=await import("node:module");var v=e(self.location.href)}var m=[],b="./this.program",g=(e,t)=>{throw t},A=self.location.href,T="";function O(e){return o.locateFile?o.locateFile(e,T):T+e}var _,P;if(d){var x=v("node:fs");A.startsWith("file:")&&(T=v("node:path").dirname(v("node:url").fileURLToPath(A))+"/"),P=e=>{e=re(e)?new URL(e):e;var t=x.readFileSync(e);return t},_=async(e,t=!0)=>{e=re(e)?new URL(e):e;var i=x.readFileSync(e,t?void 0:"utf8");return i},process.argv.length>1&&(b=process.argv[1].replace(/\\/g,"/")),m=process.argv.slice(2),g=(e,t)=>{throw process.exitCode=e,t}}else if(f||u){try{T=new URL(".",A).href}catch{}_=async e=>{var t=await fetch(e,{credentials:"same-origin"});if(t.ok)return t.arrayBuffer();throw new Error(t.status+" : "+t.url)}}var j=console.log.bind(console),R=console.error.bind(console),M,L=!1,Z,re=e=>e.startsWith("file://");class ve{}class xe extends ve{}var Ce=!1;function Ze(){return Dr.buffer}function le(){if(!ce?.buffer?.resizable){var e=Ze();ce=new Int8Array(e),ar=new Int16Array(e),or=new Uint8Array(e),he=new Int32Array(e),ee=new Uint32Array(e),ot=new Float32Array(e),at=new Float64Array(e),me=new BigInt64Array(e)}}function ze(){var e=o.preRun;e&&(typeof e=="function"&&(e=[e]),Qe.push(...e)),de(Qe)}function oe(){Ce=!0,!o.noFSInit&&!s.initialized&&s.init(),qe.init(),rr.s(),s.ignorePermissions=!1}function Ve(){var e=o.postRun;e&&(typeof e=="function"&&(e=[e]),Ee.push(...e)),de(Ee)}function W(e){o.onAbort?.(e),e=`Aborted(${e})`,R(e),L=!0,e+=". Build with -sASSERTIONS for more info.";var t=new WebAssembly.RuntimeError(e);throw t}var Pe;function Le(){return o.locateFile?O("espeak-ng.wasm"):new URL("espeak-ng.wasm",self.location.href).href}function Ne(e){if(P)return P(e);throw"both async and sync fetching of the wasm failed"}async function fr(e){if(!M)try{var t=await _(e);return new Uint8Array(t)}catch{}return Ne(e)}async function ye(e,t){try{var i=await fr(e),l=await WebAssembly.instantiate(i,t);return l}catch(h){R(`failed to asynchronously prepare wasm: ${h}`),W(h)}}async function Ae(e,t,i){if(!e&&!d)try{var l=fetch(t,{credentials:"same-origin"}),h=await WebAssembly.instantiateStreaming(l,i);return h}catch(y){R(`wasm streaming compile failed: ${y}`),R("falling back to ArrayBuffer instantiation")}return ye(t,i)}function cr(){var e={a:On};return e}async function be(){function e(k){return rr=k.exports,Sn(rr),le(),rr}function t(k){return e(k.instance)}var i=cr(),l=o.instantiateWasm;if(l)return new Promise(k=>{l(i,S=>k(e(S)))});Pe??=Le();var h=await Ae(M,Pe,i),y=t(h);return y}class gr{name="ExitStatus";constructor(t){this.message=`Program terminated with exit(${t})`,this.status=t}}var ce,de=e=>{for(;e.length>0;)e.shift()(o)},Ee=[],Qe=[],I=!0,Q=e=>Fr(e),Je=()=>Gt(),he,tr=()=>{var e=he[+N.varargs>>2];return N.varargs+=4,e},nr=tr,te={isAbs:e=>e.charAt(0)==="/",splitPath:e=>{var t=/^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/;return t.exec(e).slice(1)},normalizeArray:(e,t)=>{for(var i=0,l=e.length-1;l>=0;l--){var h=e[l];h==="."?e.splice(l,1):h===".."?(e.splice(l,1),i++):i&&(e.splice(l,1),i--)}if(t)for(;i;i--)e.unshift("..");return e},normalize:e=>{var t=te.isAbs(e),i=e.slice(-1)==="/";return e=te.normalizeArray(e.split("/").filter(l=>!!l),!t).join("/"),!e&&!t&&(e="."),e&&i&&(e+="/"),(t?"/":"")+e},dirname:e=>{var t=te.splitPath(e),i=t[0],l=t[1];return!i&&!l?".":(l&&(l=l.slice(0,-1)),i+l)},basename:e=>e&&e.match(/([^\/]+|\/)\/*$/)[1],join:(...e)=>te.normalize(e.join("/")),join2:(e,t)=>te.normalize(e+"/"+t)},Fe=()=>{if(d){var e=v("node:crypto");return t=>(e.randomFillSync(t),0)}return t=>(crypto.getRandomValues(t),0)},Vr=e=>(Vr=Fe())(e),De={resolve:(...e)=>{for(var t="",i=!1,l=e.length-1;l>=-1&&!i;l--){var h=l>=0?e[l]:s.cwd();if(typeof h!="string")throw new TypeError("Arguments to path.resolve must be strings");if(!h)return"";t=h+"/"+t,i=te.isAbs(h)}return t=te.normalizeArray(t.split("/").filter(y=>!!y),!i).join("/"),(i?"/":"")+t||"."},relative:(e,t)=>{e=De.resolve(e).slice(1),t=De.resolve(t).slice(1);function i(D){for(var X=0;X<D.length&&D[X]==="";X++);for(var J=D.length-1;J>=0&&D[J]==="";J--);return X>J?[]:D.slice(X,J-X+1)}for(var l=i(e.split("/")),h=i(t.split("/")),y=Math.min(l.length,h.length),k=y,S=0;S<y;S++)if(l[S]!==h[S]){k=S;break}for(var U=[],S=k;S<l.length;S++)U.push("..");return U=U.concat(h.slice(k)),U.join("/")}},dr=globalThis.TextDecoder&&new TextDecoder,pt=(e,t,i,l)=>{var h=t+i;if(l)return h;for(;e[t]&&!(t>=h);)++t;return t},Re=(e,t=0,i,l)=>{var h=pt(e,t,i,l);if(h-t>16&&e.buffer&&dr)return dr.decode(e.subarray(t,h));for(var y="";t<h;){var k=e[t++];if(!(k&128)){y+=String.fromCharCode(k);continue}var S=e[t++]&63;if((k&224)==192){y+=String.fromCharCode((k&31)<<6|S);continue}var U=e[t++]&63;if((k&240)==224?k=(k&15)<<12|S<<6|U:k=(k&7)<<18|S<<12|U<<6|e[t++]&63,k<65536)y+=String.fromCharCode(k);else{var D=k-65536;y+=String.fromCharCode(55296|D>>10,56320|D&1023)}}return y},br=[],Rr=e=>{for(var t=0,i=0;i<e.length;++i){var l=e.charCodeAt(i);l<=127?t++:l<=2047?t+=2:l>=55296&&l<=57343?(t+=4,++i):t+=3}return t},mt=(e,t,i,l)=>{if(!(l>0))return 0;for(var h=i,y=i+l-1,k=0;k<e.length;++k){var S=e.codePointAt(k);if(S<=127){if(i>=y)break;t[i++]=S}else if(S<=2047){if(i+1>=y)break;t[i++]=192|S>>6,t[i++]=128|S&63}else if(S<=65535){if(i+2>=y)break;t[i++]=224|S>>12,t[i++]=128|S>>6&63,t[i++]=128|S&63}else{if(i+3>=y)break;t[i++]=240|S>>18,t[i++]=128|S>>12&63,t[i++]=128|S>>6&63,t[i++]=128|S&63,k++}}return t[i]=0,i-h},qr=(e,t,i)=>{var l=i>0?i:Rr(e)+1,h=new Array(l),y=mt(e,h,0,h.length);return t&&(h.length=y),h},wt=()=>{if(!br.length){var e=null;if(d){var t=256,i=Buffer.alloc(t),l=0,h=process.stdin.fd;try{l=x.readSync(h,i,0,t)}catch(y){if(y.toString().includes("EOF"))l=0;else throw y}l>0&&(e=i.slice(0,l).toString("utf-8"))}else globalThis.window?.prompt&&(e=window.prompt("Input: "),e!==null&&(e+=`
`));if(!e)return null;br=qr(e,!0)}return br.shift()},qe={ttys:[],init(){},shutdown(){},register(e,t){qe.ttys[e]={input:[],output:[],ops:t},s.registerDevice(e,qe.stream_ops)},stream_ops:{open(e){var t=qe.ttys[e.node.rdev];if(!t)throw new s.ErrnoError(43);e.tty=t,e.seekable=!1},close(e){e.tty.ops.fsync(e.tty)},fsync(e){e.tty.ops.fsync(e.tty)},read(e,t,i,l,h){if(!e.tty||!e.tty.ops.get_char)throw new s.ErrnoError(60);for(var y=0,k=0;k<l;k++){var S;try{S=e.tty.ops.get_char(e.tty)}catch{throw new s.ErrnoError(29)}if(S===void 0&&!y)throw new s.ErrnoError(6);if(S==null||(y++,t[i+k]=S,S===10))break}return y&&(e.node.atime=Date.now()),y},write(e,t,i,l,h){if(!e.tty||!e.tty.ops.put_char)throw new s.ErrnoError(60);try{for(var y=0;y<l;y++)e.tty.ops.put_char(e.tty,t[i+y])}catch{throw new s.ErrnoError(29)}return l&&(e.node.mtime=e.node.ctime=Date.now()),y}},default_tty_ops:{get_char(e){return wt()},put_char(e,t){t===null||t===10?(j(Re(e.output)),e.output=[]):t!=0&&e.output.push(t)},fsync(e){e.output?.length>0&&(j(Re(e.output)),e.output=[])},ioctl_tcgets(e){return{c_iflag:25856,c_oflag:5,c_cflag:191,c_lflag:35387,c_cc:[3,28,127,21,4,0,1,0,17,19,26,0,18,15,23,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]}},ioctl_tcsets(e,t,i){return 0},ioctl_tiocgwinsz(e){return[24,80]}},default_tty1_ops:{put_char(e,t){t===null||t===10?(R(Re(e.output)),e.output=[]):t!=0&&e.output.push(t)},fsync(e){e.output?.length>0&&(R(Re(e.output)),e.output=[])}}},vt=e=>{W()},z={ops_table:null,mount(e){return z.createNode(null,"/",16895,0)},createNode(e,t,i,l){if(s.isBlkdev(i)||s.isFIFO(i))throw new s.ErrnoError(63);z.ops_table||={dir:{node:{getattr:z.node_ops.getattr,setattr:z.node_ops.setattr,lookup:z.node_ops.lookup,mknod:z.node_ops.mknod,rename:z.node_ops.rename,unlink:z.node_ops.unlink,rmdir:z.node_ops.rmdir,readdir:z.node_ops.readdir,symlink:z.node_ops.symlink},stream:{llseek:z.stream_ops.llseek}},file:{node:{getattr:z.node_ops.getattr,setattr:z.node_ops.setattr},stream:{llseek:z.stream_ops.llseek,read:z.stream_ops.read,write:z.stream_ops.write,mmap:z.stream_ops.mmap,msync:z.stream_ops.msync}},link:{node:{getattr:z.node_ops.getattr,setattr:z.node_ops.setattr,readlink:z.node_ops.readlink},stream:{}},chrdev:{node:{getattr:z.node_ops.getattr,setattr:z.node_ops.setattr},stream:s.chrdev_stream_ops}};var h=s.createNode(e,t,i,l);return s.isDir(h.mode)?(h.node_ops=z.ops_table.dir.node,h.stream_ops=z.ops_table.dir.stream,h.contents={}):s.isFile(h.mode)?(h.node_ops=z.ops_table.file.node,h.stream_ops=z.ops_table.file.stream,h.usedBytes=0,h.contents=z.emptyFileContents??=new Uint8Array(0)):s.isLink(h.mode)?(h.node_ops=z.ops_table.link.node,h.stream_ops=z.ops_table.link.stream):s.isChrdev(h.mode)&&(h.node_ops=z.ops_table.chrdev.node,h.stream_ops=z.ops_table.chrdev.stream),h.atime=h.mtime=h.ctime=Date.now(),e&&(e.contents[t]=h,e.atime=e.mtime=e.ctime=h.atime),h},getFileDataAsTypedArray(e){return e.contents.subarray(0,e.usedBytes)},expandFileStorage(e,t){var i=e.contents.length;if(!(i>=t)){var l=1024*1024;t=Math.max(t,i*(i<l?2:1.125)>>>0),i&&(t=Math.max(t,256));var h=z.getFileDataAsTypedArray(e);e.contents=new Uint8Array(t),e.contents.set(h)}},resizeFileStorage(e,t){if(e.usedBytes!=t){var i=e.contents;e.contents=new Uint8Array(t),e.contents.set(i.subarray(0,Math.min(t,e.usedBytes))),e.usedBytes=t}},node_ops:{getattr(e){var t={};return t.dev=s.isChrdev(e.mode)?e.id:1,t.ino=e.id,t.mode=e.mode,t.nlink=1,t.uid=0,t.gid=0,t.rdev=e.rdev,s.isDir(e.mode)?t.size=4096:s.isFile(e.mode)?t.size=e.usedBytes:s.isLink(e.mode)?t.size=e.link.length:t.size=0,t.atime=new Date(e.atime),t.mtime=new Date(e.mtime),t.ctime=new Date(e.ctime),t.blksize=4096,t.blocks=Math.ceil(t.size/t.blksize),t},setattr(e,t){for(let i of["mode","atime","mtime","ctime"])t[i]!=null&&(e[i]=t[i]);t.size!==void 0&&z.resizeFileStorage(e,t.size)},lookup(e,t){throw z.doesNotExistError||(z.doesNotExistError=new s.ErrnoError(44),z.doesNotExistError.stack="<generic error, no stack>"),z.doesNotExistError},mknod(e,t,i,l){return z.createNode(e,t,i,l)},rename(e,t,i){var l;try{l=s.lookupNode(t,i)}catch{}if(l){if(s.isDir(e.mode))for(var h in l.contents)throw new s.ErrnoError(55);s.hashRemoveNode(l)}delete e.parent.contents[e.name],t.contents[i]=e,e.name=i,t.ctime=t.mtime=e.parent.ctime=e.parent.mtime=Date.now()},unlink(e,t){delete e.contents[t],e.ctime=e.mtime=Date.now()},rmdir(e,t){var i=s.lookupNode(e,t);for(var l in i.contents)throw new s.ErrnoError(55);delete e.contents[t],e.ctime=e.mtime=Date.now()},readdir(e){return[".","..",...Object.keys(e.contents)]},symlink(e,t,i){var l=z.createNode(e,t,41471,0);return l.link=i,l},readlink(e){if(!s.isLink(e.mode))throw new s.ErrnoError(28);return e.link}},stream_ops:{read(e,t,i,l,h){var y=e.node.contents;if(h>=e.node.usedBytes)return 0;var k=Math.min(e.node.usedBytes-h,l);return t.set(y.subarray(h,h+k),i),k},write(e,t,i,l,h,y){if(t.buffer===ce.buffer&&(y=!1),!l)return 0;var k=e.node;return k.mtime=k.ctime=Date.now(),y?(k.contents=t.subarray(i,i+l),k.usedBytes=l):!k.usedBytes&&!h?(k.contents=t.slice(i,i+l),k.usedBytes=l):(z.expandFileStorage(k,h+l),k.contents.set(t.subarray(i,i+l),h),k.usedBytes=Math.max(k.usedBytes,h+l)),l},llseek(e,t,i){var l=t;if(i===1?l+=e.position:i===2&&s.isFile(e.node.mode)&&(l+=e.node.usedBytes),l<0)throw new s.ErrnoError(28);return l},mmap(e,t,i,l,h){if(!s.isFile(e.node.mode))throw new s.ErrnoError(43);var y,k,S=e.node.contents;if(!(h&2)&&S.buffer===ce.buffer)k=!1,y=S.byteOffset;else{if(k=!0,y=vt(t),!y)throw new s.ErrnoError(48);S&&((i>0||i+t<S.length)&&(S.subarray?S=S.subarray(i,i+t):S=Array.prototype.slice.call(S,i,i+t)),ce.set(S,y))}return{ptr:y,allocated:k}},msync(e,t,i,l,h){return z.stream_ops.write(e,t,0,l,i,!1),0}}},yt=e=>{if(typeof e!="string")return e;var t={r:0,"r+":2,w:577,"w+":578,a:1089,"a+":1090},i=t[e];if(typeof i>"u")throw new Error(`Unknown file open mode: ${e}`);return i},Mr=e=>(typeof e=="string"&&(e=qr(e,!0)),e.subarray||(e=new Uint8Array(e)),e),Ur=(e,t)=>{var i=0;return e&&(i|=365),t&&(i|=146),i},hr=async e=>{var t=await _(e);return new Uint8Array(t)},se=(...e)=>s.createDataFile(...e),Yr=e=>e,Xr=null,Kr=async()=>Xr,Te=0,pr=null,Zr=e=>{Te--,o.monitorRunDependencies?.(Te),Te||pr()},Ye=e=>{Te||(Xr=new Promise(t=>pr=t)),Te++,o.monitorRunDependencies?.(Te)},nn=[],gt=async(e,t)=>{typeof Browser<"u"&&Browser.init();for(var i of nn)if(i.canHandle(t))return i.handle(e,t);return e},xr=async(e,t,i,l,h,y,k,S)=>{var U=t?De.resolve(te.join2(e,t)):e,D=Yr(`cp ${U}`);Ye(D);try{var X=i;typeof i=="string"&&(X=await hr(i)),X=await gt(X,U),S?.(),y||se(e,t,X,l,h,k)}finally{Zr(D)}},bt=(e,t,i,l,h,y,k,S,U,D)=>{xr(e,t,i,l,h,S,U,D).then(y).catch(k)},s={root:null,mounts:[],devices:{},streams:[],nextInode:1,nameTable:null,currentPath:"/",initialized:!1,ignorePermissions:!0,filesystems:null,syncFSRequests:0,ErrnoError:class{name="ErrnoError";constructor(e){this.errno=e}},FSStream:class{shared={};get object(){return this.node}set object(e){this.node=e}get isRead(){return(this.flags&2097155)!==1}get isWrite(){return(this.flags&2097155)!==0}get isAppend(){return this.flags&1024}get flags(){return this.shared.flags}set flags(e){this.shared.flags=e}get position(){return this.shared.position}set position(e){this.shared.position=e}},FSNode:class{node_ops={};stream_ops={};readMode=365;writeMode=146;mounted=null;constructor(e,t,i,l){e||(e=this),this.parent=e,this.mount=e.mount,this.id=s.nextInode++,this.name=t,this.mode=i,this.rdev=l,this.atime=this.mtime=this.ctime=Date.now()}get read(){return(this.mode&this.readMode)===this.readMode}set read(e){e?this.mode|=this.readMode:this.mode&=~this.readMode}get write(){return(this.mode&this.writeMode)===this.writeMode}set write(e){e?this.mode|=this.writeMode:this.mode&=~this.writeMode}get isFolder(){return s.isDir(this.mode)}get isDevice(){return s.isChrdev(this.mode)}addListener(e,t=!1){var i={cb:e,exclusive:t},l=this.listeners??=new Set;return l.add(i),{listeners:l,entry:i}}notifyListeners(e){if(this.listeners){var t;for(var i of this.listeners)i.exclusive?(t||=[]).push(i):i.cb(e);if(t){var l=(this.exclTurn||0)%t.length;this.exclTurn=l+1,t[l].cb(e)}}}},lookupPath(e,t={}){if(!e)throw new s.ErrnoError(44);t.follow_mount??=!0,te.isAbs(e)||(e=s.cwd()+"/"+e);e:for(var i=0;i<40;i++){for(var l=e.split("/").filter(D=>!!D),h=s.root,y="/",k=0;k<l.length;k++){var S=k===l.length-1;if(S&&t.parent)break;if(l[k]!=="."){if(l[k]===".."){if(y=te.dirname(y),s.isRoot(h)){e=y+"/"+l.slice(k+1).join("/"),i--;continue e}else h=h.parent;continue}y=te.join2(y,l[k]);try{h=s.lookupNode(h,l[k])}catch(D){if(D?.errno===44&&S&&t.noent_okay)return{path:y};throw D}if(s.isMountpoint(h)&&(!S||t.follow_mount)&&(h=h.mounted.root),s.isLink(h.mode)&&(!S||t.follow)){if(!h.node_ops.readlink)throw new s.ErrnoError(52);var U=h.node_ops.readlink(h);te.isAbs(U)||(U=te.dirname(y)+"/"+U),e=U+"/"+l.slice(k+1).join("/");continue e}}}return{path:y,node:h}}throw new s.ErrnoError(32)},getPath(e){for(var t;;){if(s.isRoot(e)){var i=e.mount.mountpoint;return t?i[i.length-1]!=="/"?`${i}/${t}`:i+t:i}t=t?`${e.name}/${t}`:e.name,e=e.parent}},hashName(e,t){for(var i=0,l=0;l<t.length;l++)i=(i<<5)-i+t.charCodeAt(l)|0;return(e+i>>>0)%s.nameTable.length},hashAddNode(e){var t=s.hashName(e.parent.id,e.name);e.name_next=s.nameTable[t],s.nameTable[t]=e},hashRemoveNode(e){var t=s.hashName(e.parent.id,e.name);if(s.nameTable[t]===e)s.nameTable[t]=e.name_next;else for(var i=s.nameTable[t];i;){if(i.name_next===e){i.name_next=e.name_next;break}i=i.name_next}},lookupNode(e,t){var i=s.mayLookup(e);if(i)throw new s.ErrnoError(i);for(var l=s.hashName(e.id,t),h=s.nameTable[l];h;h=h.name_next){var y=h.name;if(h.parent.id===e.id&&y===t)return h}return s.lookup(e,t)},createNode(e,t,i,l){var h=new s.FSNode(e,t,i,l);return s.hashAddNode(h),h},destroyNode(e){s.hashRemoveNode(e)},isRoot(e){return e===e.parent},isMountpoint(e){return!!e.mounted},isFile(e){return(e&61440)===32768},isDir(e){return(e&61440)===16384},isLink(e){return(e&61440)===40960},isChrdev(e){return(e&61440)===8192},isBlkdev(e){return(e&61440)===24576},isFIFO(e){return(e&61440)===4096},isSocket(e){return(e&49152)===49152},flagsToPermissionString(e){var t=["r","w","rw"][e&3];return e&512&&(t+="w"),t},nodePermissions(e,t){return s.ignorePermissions?0:t.includes("r")&&!(e.mode&292)||t.includes("w")&&!(e.mode&146)||t.includes("x")&&!(e.mode&73)?2:0},mayLookup(e){if(!s.isDir(e.mode))return 54;var t=s.nodePermissions(e,"x");return t||(e.node_ops.lookup?0:2)},mayCreate(e,t){if(!s.isDir(e.mode))return 54;try{var i=s.lookupNode(e,t);return 20}catch{}return s.nodePermissions(e,"wx")},mayDelete(e,t,i){var l;try{l=s.lookupNode(e,t)}catch(y){return y.errno}var h=s.nodePermissions(e,"wx");if(h)return h;if(i){if(!s.isDir(l.mode))return 54;if(s.isRoot(l)||s.getPath(l)===s.cwd())return 10}else if(s.isDir(l.mode))return 31;return 0},mayOpen(e,t){if(!e)return 44;if(s.isLink(e.mode))return 32;var i=s.flagsToPermissionString(t);return s.isDir(e.mode)&&(i!=="r"||t&576)?31:s.nodePermissions(e,i)},checkOpExists(e,t){if(!e)throw new s.ErrnoError(t);return e},MAX_OPEN_FDS:4096,nextfd(){for(var e=0;e<=s.MAX_OPEN_FDS;e++)if(!s.streams[e])return e;throw new s.ErrnoError(33)},getStreamChecked(e){var t=s.getStream(e);if(!t)throw new s.ErrnoError(8);return t},getStream:e=>s.streams[e],createStream(e,t=-1){return e=Object.assign(new s.FSStream,e),t==-1&&(t=s.nextfd()),e.fd=t,s.streams[t]=e,e},closeStream(e){s.streams[e]=null},dupStream(e,t=-1){var i=s.createStream(e,t);return i.stream_ops?.dup?.(i),i},doSetAttr(e,t,i){var l=e?.stream_ops.setattr,h=l?e:t;l??=t.node_ops.setattr,s.checkOpExists(l,63);try{l(h,i)}catch(y){throw y instanceof RangeError?new s.ErrnoError(22):y}},chrdev_stream_ops:{open(e){var t=s.getDevice(e.node.rdev);e.stream_ops=t.stream_ops,e.stream_ops.open?.(e)},llseek(){throw new s.ErrnoError(70)}},major:e=>e>>8,minor:e=>e&255,makedev:(e,t)=>e<<8|t,registerDevice(e,t){s.devices[e]={stream_ops:t}},getDevice:e=>s.devices[e],getMounts(e){for(var t=[],i=[e];i.length;){var l=i.pop();t.push(l),i.push(...l.mounts)}return t},syncfs(e,t){typeof e=="function"&&(t=e,e=!1),s.syncFSRequests++,s.syncFSRequests>1&&R(`warning: ${s.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);var i=s.getMounts(s.root.mount),l=0;function h(S){return s.syncFSRequests--,t(S)}function y(S){if(S)return y.errored?void 0:(y.errored=!0,h(S));++l>=i.length&&h(null)}for(var k of i)k.type.syncfs?k.type.syncfs(k,e,y):y(null)},mount(e,t,i){var l=i==="/",h=!i,y;if(l&&s.root)throw new s.ErrnoError(10);if(!l&&!h){var k=s.lookupPath(i,{follow_mount:!1});if(i=k.path,y=k.node,s.isMountpoint(y))throw new s.ErrnoError(10);if(!s.isDir(y.mode))throw new s.ErrnoError(54)}var S={type:e,opts:t,mountpoint:i,mounts:[]},U=e.mount(S);return U.mount=S,S.root=U,l?s.root=U:y&&(y.mounted=S,y.mount&&y.mount.mounts.push(S)),U},unmount(e){var t=s.lookupPath(e,{follow_mount:!1});if(!s.isMountpoint(t.node))throw new s.ErrnoError(28);var i=t.node,l=i.mounted,h=s.getMounts(l);for(var[y,k]of Object.entries(s.nameTable))for(;k;){var S=k.name_next;h.includes(k.mount)&&s.destroyNode(k),k=S}i.mounted=null;var U=i.mount.mounts.indexOf(l);i.mount.mounts.splice(U,1)},lookup(e,t){return e.node_ops.lookup(e,t)},mknod(e,t,i){var l=s.lookupPath(e,{parent:!0}),h=l.node,y=te.basename(e);if(!y)throw new s.ErrnoError(28);if(y==="."||y==="..")throw new s.ErrnoError(20);var k=s.mayCreate(h,y);if(k)throw new s.ErrnoError(k);if(!h.node_ops.mknod)throw new s.ErrnoError(63);return h.node_ops.mknod(h,y,t,i)},statfs(e){return s.statfsNode(s.lookupPath(e,{follow:!0}).node)},statfsStream(e){return s.statfsNode(e.node)},statfsNode(e){var t={bsize:4096,frsize:4096,blocks:1e6,bfree:5e5,bavail:5e5,files:s.nextInode,ffree:s.nextInode-1,fsid:42,flags:2,namelen:255};return e.node_ops.statfs&&Object.assign(t,e.node_ops.statfs(e.mount.opts.root)),t},create(e,t=438){return t&=4095,t|=32768,s.mknod(e,t,0)},mkdir(e,t=511){return t&=1023,t|=16384,s.mknod(e,t,0)},mkdirTree(e,t){var i=e.split("/"),l="";for(var h of i)if(h){(l||te.isAbs(e))&&(l+="/"),l+=h;try{s.mkdir(l,t)}catch(y){if(y.errno!=20)throw y}}},mkdev(e,t,i){return typeof i>"u"&&(i=t,t=438),t|=8192,s.mknod(e,t,i)},symlink(e,t){if(!De.resolve(e))throw new s.ErrnoError(44);var i=s.lookupPath(t,{parent:!0}),l=i.node;if(!l)throw new s.ErrnoError(44);var h=te.basename(t),y=s.mayCreate(l,h);if(y)throw new s.ErrnoError(y);if(!l.node_ops.symlink)throw new s.ErrnoError(63);return l.node_ops.symlink(l,h,e)},link(e,t,i){var l=s.lookupPath(t,{parent:!0}),h=l.node;if(!h)throw new s.ErrnoError(44);var y=te.basename(t),k=s.mayCreate(h,y);if(k)throw new s.ErrnoError(k);if(!h.node_ops.link)throw new s.ErrnoError(34);return h.node_ops.link(h,y,e,i)},rename(e,t){var i=te.dirname(e),l=te.dirname(t),h=te.basename(e),y=te.basename(t),k,S,U;if(k=s.lookupPath(e,{parent:!0}),S=k.node,k=s.lookupPath(t,{parent:!0}),U=k.node,!S||!U)throw new s.ErrnoError(44);if(S.mount!==U.mount)throw new s.ErrnoError(75);var D=s.lookupNode(S,h),X=De.relative(e,l);if(X.charAt(0)!==".")throw new s.ErrnoError(28);if(X=De.relative(t,i),X.charAt(0)!==".")throw new s.ErrnoError(55);var J;try{J=s.lookupNode(U,y)}catch{}if(D!==J){var $=s.isDir(D.mode),Y=s.mayDelete(S,h,$);if(Y)throw new s.ErrnoError(Y);if(Y=J?s.mayDelete(U,y,$):s.mayCreate(U,y),Y)throw new s.ErrnoError(Y);if(!S.node_ops.rename)throw new s.ErrnoError(63);if(s.isMountpoint(D)||J&&s.isMountpoint(J))throw new s.ErrnoError(10);if(U!==S&&(Y=s.nodePermissions(S,"w"),Y))throw new s.ErrnoError(Y);s.hashRemoveNode(D);try{S.node_ops.rename(D,U,y),D.parent=U}catch(K){throw K}finally{s.hashAddNode(D)}}},rmdir(e){var t=s.lookupPath(e,{parent:!0}),i=t.node,l=te.basename(e),h=s.lookupNode(i,l),y=s.mayDelete(i,l,!0);if(y)throw new s.ErrnoError(y);if(!i.node_ops.rmdir)throw new s.ErrnoError(63);if(s.isMountpoint(h))throw new s.ErrnoError(10);i.node_ops.rmdir(i,l),s.destroyNode(h)},readdir(e){var t=s.lookupPath(e,{follow:!0}),i=t.node,l=s.checkOpExists(i.node_ops.readdir,54);return l(i)},unlink(e){var t=s.lookupPath(e,{parent:!0}),i=t.node;if(!i)throw new s.ErrnoError(44);var l=te.basename(e),h=s.lookupNode(i,l),y=s.mayDelete(i,l,!1);if(y)throw new s.ErrnoError(y);if(!i.node_ops.unlink)throw new s.ErrnoError(63);if(s.isMountpoint(h))throw new s.ErrnoError(10);i.node_ops.unlink(i,l),s.destroyNode(h)},readlink(e){var t=s.lookupPath(e),i=t.node;if(!i)throw new s.ErrnoError(44);if(!i.node_ops.readlink)throw new s.ErrnoError(28);return i.node_ops.readlink(i)},stat(e,t){var i=s.lookupPath(e,{follow:!t}),l=i.node,h=s.checkOpExists(l.node_ops.getattr,63);return h(l)},fstat(e){var t=s.getStreamChecked(e),i=t.node,l=t.stream_ops.getattr,h=l?t:i;return l??=i.node_ops.getattr,s.checkOpExists(l,63),l(h)},lstat(e){return s.stat(e,!0)},doChmod(e,t,i,l){s.doSetAttr(e,t,{mode:i&4095|t.mode&-4096,ctime:Date.now(),dontFollow:l})},chmod(e,t,i){var l;if(typeof e=="string"){var h=s.lookupPath(e,{follow:!i});l=h.node}else l=e;s.doChmod(null,l,t,i)},lchmod(e,t){s.chmod(e,t,!0)},fchmod(e,t){var i=s.getStreamChecked(e);s.doChmod(i,i.node,t,!1)},doChown(e,t,i){s.doSetAttr(e,t,{timestamp:Date.now(),dontFollow:i})},chown(e,t,i,l){var h;if(typeof e=="string"){var y=s.lookupPath(e,{follow:!l});h=y.node}else h=e;s.doChown(null,h,l)},lchown(e,t,i){s.chown(e,t,i,!0)},fchown(e,t,i){var l=s.getStreamChecked(e);s.doChown(l,l.node,!1)},doTruncate(e,t,i){if(s.isDir(t.mode))throw new s.ErrnoError(31);if(!s.isFile(t.mode))throw new s.ErrnoError(28);var l=s.nodePermissions(t,"w");if(l)throw new s.ErrnoError(l);s.doSetAttr(e,t,{size:i,timestamp:Date.now()})},truncate(e,t){if(t<0)throw new s.ErrnoError(28);var i;if(typeof e=="string"){var l=s.lookupPath(e,{follow:!0});i=l.node}else i=e;s.doTruncate(null,i,t)},ftruncate(e,t){var i=s.getStreamChecked(e);if(t<0||(i.flags&2097155)===0)throw new s.ErrnoError(28);s.doTruncate(i,i.node,t)},utime(e,t,i,l){var h=s.lookupPath(e,{follow:!l});s.doSetAttr(null,h.node,{atime:t,mtime:i,dontFollow:l})},open(e,t,i=438){if(e==="")throw new s.ErrnoError(44);t=yt(t),t&64?i=i&4095|32768:i=0;var l,h;if(typeof e=="object")l=e;else{h=e.endsWith("/");var y=s.lookupPath(e,{follow:!(t&131072),noent_okay:!0});l=y.node,e=y.path}var k=!1;if(t&64)if(l){if(t&128)throw new s.ErrnoError(20)}else{if(h)throw new s.ErrnoError(31);l=s.mknod(e,i|511,0),k=!0}if(!l)throw new s.ErrnoError(44);if(s.isChrdev(l.mode)&&(t&=-513),t&65536&&!s.isDir(l.mode))throw new s.ErrnoError(54);if(!k){var S=s.mayOpen(l,t);if(S)throw new s.ErrnoError(S)}t&512&&!k&&s.truncate(l,0),t&=-131713;var U=s.createStream({node:l,path:s.getPath(l),flags:t,seekable:!0,position:0,stream_ops:l.stream_ops,ungotten:[],error:!1});return U.stream_ops.open&&U.stream_ops.open(U),k&&s.chmod(l,i&511),U},close(e){if(s.isClosed(e))throw new s.ErrnoError(8);e.getdents&&(e.getdents=null),e.node?.notifyListeners(32);try{e.stream_ops.close&&e.stream_ops.close(e)}catch(t){throw t}finally{s.closeStream(e.fd)}e.fd=null},isClosed(e){return e.fd===null},llseek(e,t,i){if(s.isClosed(e))throw new s.ErrnoError(8);if(!e.seekable||!e.stream_ops.llseek)throw new s.ErrnoError(70);if(i!=0&&i!=1&&i!=2)throw new s.ErrnoError(28);return e.position=e.stream_ops.llseek(e,t,i),e.ungotten=[],e.position},read(e,t,i,l,h){if(l<0||h<0)throw new s.ErrnoError(28);if(s.isClosed(e))throw new s.ErrnoError(8);if((e.flags&2097155)===1)throw new s.ErrnoError(8);if(s.isDir(e.node.mode))throw new s.ErrnoError(31);if(!e.stream_ops.read)throw new s.ErrnoError(28);var y=typeof h<"u";if(!y)h=e.position;else if(!e.seekable)throw new s.ErrnoError(70);var k=e.stream_ops.read(e,t,i,l,h);return y||(e.position+=k),k},write(e,t,i,l,h,y){if(l<0||h<0)throw new s.ErrnoError(28);if(s.isClosed(e))throw new s.ErrnoError(8);if((e.flags&2097155)===0)throw new s.ErrnoError(8);if(s.isDir(e.node.mode))throw new s.ErrnoError(31);if(!e.stream_ops.write)throw new s.ErrnoError(28);e.seekable&&e.flags&1024&&s.llseek(e,0,2);var k=typeof h<"u";if(!k)h=e.position;else if(!e.seekable)throw new s.ErrnoError(70);var S=e.stream_ops.write(e,t,i,l,h,y);return k||(e.position+=S),S},mmap(e,t,i,l,h){if(l&2&&!(h&2)&&(e.flags&2097155)!==2)throw new s.ErrnoError(2);if((e.flags&2097155)===1)throw new s.ErrnoError(2);if(!e.stream_ops.mmap)throw new s.ErrnoError(43);if(!t)throw new s.ErrnoError(28);return e.stream_ops.mmap(e,t,i,l,h)},msync(e,t,i,l,h){return e.stream_ops.msync?e.stream_ops.msync(e,t,i,l,h):0},ioctl(e,t,i){if(!e.stream_ops.ioctl)throw new s.ErrnoError(59);return e.stream_ops.ioctl(e,t,i)},readFile(e,t={}){t.flags=t.flags??0,t.encoding=t.encoding??"binary",t.encoding!=="utf8"&&t.encoding!=="binary"&&W(`Invalid encoding type "${t.encoding}"`);var i=s.open(e,t.flags),l=s.stat(e),h=l.size,y=new Uint8Array(h);return s.read(i,y,0,h,0),t.encoding==="utf8"&&(y=Re(y)),s.close(i),y},writeFile(e,t,i={}){i.flags=i.flags??577;var l=s.open(e,i.flags,i.mode);t=Mr(t),s.write(l,t,0,t.byteLength,void 0,i.canOwn),s.close(l)},cwd:()=>s.currentPath,chdir(e){var t=s.lookupPath(e,{follow:!0});if(t.node===null)throw new s.ErrnoError(44);if(!s.isDir(t.node.mode))throw new s.ErrnoError(54);var i=s.nodePermissions(t.node,"x");if(i)throw new s.ErrnoError(i);s.currentPath=t.path},createDefaultDirectories(){s.mkdir("/tmp"),s.mkdir("/home"),s.mkdir("/home/web_user")},createDefaultDevices(){s.mkdir("/dev"),s.registerDevice(s.makedev(1,3),{read:()=>0,write:(l,h,y,k,S)=>k,llseek:()=>0}),s.mkdev("/dev/null",s.makedev(1,3)),qe.register(s.makedev(5,0),qe.default_tty_ops),qe.register(s.makedev(6,0),qe.default_tty1_ops),s.mkdev("/dev/tty",s.makedev(5,0)),s.mkdev("/dev/tty1",s.makedev(6,0));var e=new Uint8Array(1024),t=0,i=()=>(t||(Vr(e),t=e.byteLength),e[--t]);s.createDevice("/dev","random",i),s.createDevice("/dev","urandom",i),s.mkdir("/dev/shm"),s.mkdir("/dev/shm/tmp")},createSpecialDirectories(){s.mkdir("/proc");var e=s.mkdir("/proc/self");s.mkdir("/proc/self/fd"),s.mount({mount(){var t=s.createNode(e,"fd",16895,73);return t.stream_ops={llseek:z.stream_ops.llseek},t.node_ops={lookup(i,l){var h=+l,y=s.getStreamChecked(h),k={parent:null,mount:{mountpoint:"fake"},node_ops:{readlink:()=>y.path},id:h+1};return k.parent=k,k},readdir(){return Array.from(s.streams.entries()).filter(([i,l])=>l).map(([i,l])=>i.toString())}},t}},{},"/proc/self/fd")},createStandardStreams(e,t,i){e?s.createDevice("/dev","stdin",e):s.symlink("/dev/tty","/dev/stdin"),t?s.createDevice("/dev","stdout",null,t):s.symlink("/dev/tty","/dev/stdout"),i?s.createDevice("/dev","stderr",null,i):s.symlink("/dev/tty1","/dev/stderr");var l=s.open("/dev/stdin",0),h=s.open("/dev/stdout",1),y=s.open("/dev/stderr",1)},staticInit(){s.nameTable=new Array(4096),s.mount(z,{},"/"),s.createDefaultDirectories(),s.createDefaultDevices(),s.createSpecialDirectories(),s.filesystems={MEMFS:z}},init(e,t,i){s.initialized=!0,e??=o.stdin,t??=o.stdout,i??=o.stderr,s.createStandardStreams(e,t,i)},quit(){s.initialized=!1;for(var e of s.streams)e&&s.close(e)},findObject(e,t){var i=s.analyzePath(e,t);return i.exists?i.object:null},analyzePath(e,t){try{var i=s.lookupPath(e,{follow:!t});e=i.path}catch{}var l={isRoot:!1,exists:!1,error:0,name:null,path:null,object:null,parentExists:!1,parentPath:null,parentObject:null};try{var i=s.lookupPath(e,{parent:!0});l.parentExists=!0,l.parentPath=i.path,l.parentObject=i.node,l.name=te.basename(e),i=s.lookupPath(e,{follow:!t}),l.exists=!0,l.path=i.path,l.object=i.node,l.name=i.node.name,l.isRoot=i.path==="/"}catch(h){l.error=h.errno}return l},createPath(e,t,i,l){e=typeof e=="string"?e:s.getPath(e);for(var h=t.split("/").reverse();h.length;){var y=h.pop();if(y){var k=te.join2(e,y);try{s.mkdir(k)}catch(S){if(S.errno!=20)throw S}e=k}}return k},createFile(e,t,i,l,h){var y=te.join2(typeof e=="string"?e:s.getPath(e),t),k=Ur(l,h);return s.create(y,k)},createDataFile(e,t,i,l,h,y){var k=t;e&&(e=typeof e=="string"?e:s.getPath(e),k=t?te.join2(e,t):e);var S=Ur(l,h),U=s.create(k,S);if(i){i=Mr(i),s.chmod(U,S|146);var D=s.open(U,577);s.write(D,i,0,i.length,0,y),s.close(D),s.chmod(U,S)}},createDevice(e,t,i,l){var h=te.join2(typeof e=="string"?e:s.getPath(e),t),y=Ur(!!i,!!l);s.createDevice.major??=64;var k=s.makedev(s.createDevice.major++,0);return s.registerDevice(k,{open(S){S.seekable=!1},close(S){l?.buffer?.length&&l(10)},read(S,U,D,X,J){for(var $=0,Y=0;Y<X;Y++){var K;try{K=i()}catch{throw new s.ErrnoError(29)}if(K===void 0&&!$)throw new s.ErrnoError(6);if(K==null)break;$++,U[D+Y]=K}return $&&(S.node.atime=Date.now()),$},write(S,U,D,X,J){for(var $=0;$<X;$++)try{l(U[D+$])}catch{throw new s.ErrnoError(29)}return X&&(S.node.mtime=S.node.ctime=Date.now()),$}}),s.mkdev(h,y,k)},forceLoadFile(e){if(e.isDevice||e.isFolder||e.link||e.contents)return!0;if(globalThis.XMLHttpRequest)W("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");else try{e.contents=P(e.url)}catch{throw new s.ErrnoError(29)}},createLazyFile(e,t,i,l,h){class y{lengthKnown=!1;chunks=[];get($){if(!($>this.length-1||$<0)){var Y=$%this.chunkSize,K=$/this.chunkSize|0;return this.getter(K)[Y]}}setDataGetter($){this.getter=$}cacheLength(){var $=new XMLHttpRequest;$.open("HEAD",i,!1),$.send(null),$.status>=200&&$.status<300||$.status===304||W(`Couldn't load ${i}. Status: ${$.status}`);var Y=Number($.getResponseHeader("Content-length")),K,fe=(K=$.getResponseHeader("Accept-Ranges"))&&K==="bytes",Me=(K=$.getResponseHeader("Content-Encoding"))&&K==="gzip",F=1024*1024;fe||(F=Y);var Se=(Ie,lr)=>{Ie>lr&&W(`invalid range (${Ie}, ${lr}) or no bytes requested!`),lr>Y-1&&W(`only ${Y} bytes available! programmer error!`);var we=new XMLHttpRequest;return we.open("GET",i,!1),Y!==F&&we.setRequestHeader("Range",`bytes=${Ie}-${lr}`),we.responseType="arraybuffer",we.overrideMimeType&&we.overrideMimeType("text/plain; charset=x-user-defined"),we.send(null),we.status>=200&&we.status<300||we.status===304||W(`Couldn't load ${i}. Status: ${we.status}`),we.response!==void 0?new Uint8Array(we.response||[]):qr(we.responseText??"",!0)},ur=this;ur.setDataGetter(Ie=>{var lr=Ie*F,we=(Ie+1)*F-1;return we=Math.min(we,Y-1),typeof ur.chunks[Ie]>"u"&&(ur.chunks[Ie]=Se(lr,we)),typeof ur.chunks[Ie]>"u"&&W("doXHR failed!"),ur.chunks[Ie]}),(Me||!Y)&&(F=Y=1,Y=this.getter(0).length,F=Y,j("LazyFiles on gzip forces download of the whole file when length is accessed")),this._length=Y,this._chunkSize=F,this.lengthKnown=!0}get length(){return this.lengthKnown||this.cacheLength(),this._length}get chunkSize(){return this.lengthKnown||this.cacheLength(),this._chunkSize}}if(globalThis.XMLHttpRequest){u||W("Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc");var k=new y,S={isDevice:!1,contents:k}}else var S={isDevice:!1,url:i};var U=s.createFile(e,t,S,l,h);S.contents?U.contents=S.contents:S.url&&(U.contents=null,U.url=S.url),Object.defineProperties(U,{usedBytes:{get:function(){return this.contents.length}}});var D={};for(let[J,$]of Object.entries(U.stream_ops))D[J]=(...Y)=>(s.forceLoadFile(U),$(...Y));function X(J,$,Y,K,fe){var Me=J.node.contents;if(fe>=Me.length)return 0;var F=Math.min(Me.length-fe,K);if(Me.slice)for(var Se=0;Se<F;Se++)$[Y+Se]=Me[fe+Se];else for(var Se=0;Se<F;Se++)$[Y+Se]=Me.get(fe+Se);return F}return D.read=(J,$,Y,K,fe)=>(s.forceLoadFile(U),X(J,$,Y,K,fe)),D.mmap=(J,$,Y,K,fe)=>{s.forceLoadFile(U);var Me=vt($);if(!Me)throw new s.ErrnoError(48);return X(J,ce,Me,$,Y),{ptr:Me,allocated:!0}},U.stream_ops=D,U}},or,Qr=(e,t,i)=>e?Re(or,e,t,i):"",ee,me,N={currentUmask:18,calculateAt(e,t,i){if(te.isAbs(t))return t;var l;if(e===-100)l=s.cwd();else{var h=N.getStreamFromFD(e);l=h.path}if(t.length==0){if(!i)throw new s.ErrnoError(44);return l}return l+"/"+t},writeStat(e,t){ee[e>>2]=t.dev,ee[e+4>>2]=t.mode,ee[e+8>>2]=t.nlink,ee[e+12>>2]=t.uid,ee[e+16>>2]=t.gid,ee[e+20>>2]=t.rdev,me[e+24>>3]=BigInt(t.size),he[e+32>>2]=4096,he[e+36>>2]=t.blocks;var i=t.atime.getTime(),l=t.mtime.getTime(),h=t.ctime.getTime();return me[e+40>>3]=BigInt(Math.floor(i/1e3)),ee[e+48>>2]=i%1e3*1e3*1e3,me[e+56>>3]=BigInt(Math.floor(l/1e3)),ee[e+64>>2]=l%1e3*1e3*1e3,me[e+72>>3]=BigInt(Math.floor(h/1e3)),ee[e+80>>2]=h%1e3*1e3*1e3,me[e+88>>3]=BigInt(t.ino),0},writeStatFs(e,t){ee[e+4>>2]=t.bsize,ee[e+60>>2]=t.bsize,me[e+8>>3]=BigInt(t.blocks),me[e+16>>3]=BigInt(t.bfree),me[e+24>>3]=BigInt(t.bavail),me[e+32>>3]=BigInt(t.files),me[e+40>>3]=BigInt(t.ffree),ee[e+48>>2]=t.fsid,ee[e+64>>2]=t.flags,ee[e+56>>2]=t.namelen},doMsync(e,t,i,l,h){if(!s.isFile(t.node.mode))throw new s.ErrnoError(43);if(l&2)return 0;var y=or.subarray(e,e+i);s.msync(t,y,h,i,l)},getStreamFromFD(e){var t=s.getStreamChecked(e);return t},varargs:void 0,getStr(e){var t=Qr(e);return t}},ar;function Lr(e,t,i){N.varargs=i;try{var l=N.getStreamFromFD(e);switch(t){case 0:{var h=tr();if(h<0)return-28;for(;s.streams[h];)h++;var y;return y=s.dupStream(l,h),y.fd}case 1:case 2:return 0;case 3:return l.flags;case 4:{var h=tr(),k=289792;return l.flags=l.flags&~k|h&k,0}case 12:{var h=nr(),S=0;return ar[h+S>>1]=2,0}case 13:case 14:return 0}return-28}catch(U){if(typeof s>"u"||U.name!=="ErrnoError")throw U;return-U.errno}}var mr=(e,t,i)=>mt(e,or,t,i);function on(e,t,i){try{var l=N.getStreamFromFD(e);l.getdents||=s.readdir(l.path);for(var h=280,y=0,k=s.llseek(l,0,1),S=Math.floor(k/h),U=Math.min(l.getdents.length,S+Math.floor(i/h)),D=S;D<U;D++){var X,J,$=l.getdents[D];if($===".")X=l.node.id,J=4;else if($===".."){var Y=s.lookupPath(l.path,{parent:!0});X=Y.node.id,J=4}else{var K;try{K=s.lookupNode(l.node,$)}catch(fe){if(fe?.errno===28)continue;throw fe}X=K.id,J=s.isChrdev(K.mode)?2:s.isDir(K.mode)?4:s.isLink(K.mode)?10:8}me[t+y>>3]=BigInt(X),me[t+y+8>>3]=BigInt((D+1)*h),ar[t+y+16>>1]=280,ce[t+y+18]=J,mr($,t+y+19,256),y+=h}return s.llseek(l,D*h,0),y}catch(fe){if(typeof s>"u"||fe.name!=="ErrnoError")throw fe;return-fe.errno}}function er(e,t,i){N.varargs=i;try{var l=N.getStreamFromFD(e);switch(t){case 21509:return l.tty?0:-59;case 21505:{if(!l.tty)return-59;if(l.tty.ops.ioctl_tcgets){var h=l.tty.ops.ioctl_tcgets(l),y=nr();he[y>>2]=h.c_iflag||0,he[y+4>>2]=h.c_oflag||0,he[y+8>>2]=h.c_cflag||0,he[y+12>>2]=h.c_lflag||0;for(var k=0;k<32;k++)ce[y+k+17]=h.c_cc[k]||0;return 0}return 0}case 21510:case 21511:case 21512:return l.tty?0:-59;case 21506:case 21507:case 21508:{if(!l.tty)return-59;if(l.tty.ops.ioctl_tcsets){for(var y=nr(),S=he[y>>2],U=he[y+4>>2],D=he[y+8>>2],X=he[y+12>>2],J=[],k=0;k<32;k++)J.push(ce[y+k+17]);return l.tty.ops.ioctl_tcsets(l.tty,t,{c_iflag:S,c_oflag:U,c_cflag:D,c_lflag:X,c_cc:J})}return 0}case 21519:{if(!l.tty)return-59;var y=nr();return he[y>>2]=0,0}case 21520:return l.tty?-28:-59;case 21537:case 21531:{var y=nr();return s.ioctl(l,t,y)}case 21523:{if(!l.tty)return-59;if(l.tty.ops.ioctl_tiocgwinsz){var $=l.tty.ops.ioctl_tiocgwinsz(l.tty),y=nr();ar[y>>1]=$[0],ar[y+2>>1]=$[1]}return 0}case 21524:return l.tty?0:-59;case 21515:return l.tty?0:-59;default:return-28}}catch(Y){if(typeof s>"u"||Y.name!=="ErrnoError")throw Y;return-Y.errno}}function an(e,t,i,l){N.varargs=l;try{t=N.getStr(t),t=N.calculateAt(e,t);var h=l?tr():0;return i&64&&(h&=~N.currentUmask),s.open(t,i,h).fd}catch(y){if(typeof s>"u"||y.name!=="ErrnoError")throw y;return-y.errno}}function Jr(e){try{return e=N.getStr(e),s.rmdir(e),0}catch(t){if(typeof s>"u"||t.name!=="ErrnoError")throw t;return-t.errno}}function sn(e,t){try{return e=N.getStr(e),N.writeStat(t,s.stat(e))}catch(i){if(typeof s>"u"||i.name!=="ErrnoError")throw i;return-i.errno}}function et(e,t,i){try{if(t=N.getStr(t),t=N.calculateAt(e,t),!i)s.unlink(t);else if(i===512)s.rmdir(t);else return-28;return 0}catch(l){if(typeof s>"u"||l.name!=="ErrnoError")throw l;return-l.errno}}var un=()=>performance.now(),Et=()=>Date.now(),ln=1,fn=e=>e>=0&&e<=3,cn=9007199254740992,_t=-9007199254740992,rt=e=>e<_t||e>cn?NaN:Number(e);function kt(e,t,i){if(t=rt(t),!fn(e))return 28;var l;if(e===0)l=Et();else if(ln)l=un();else return 52;var h=Math.round(l*1e3*1e3);return me[i>>3]=BigInt(h),0}var At=()=>2147483648,tt=(e,t)=>Math.ceil(e/t)*t,Tt=e=>{var t=Dr.buffer.byteLength,i=(e-t+65535)/65536|0;try{return Dr.grow(i),le(),1}catch{}},St=e=>{var t=or.length;e>>>=0;var i=At();if(e>i)return!1;for(var l=1;l<=4;l*=2){var h=t*(1+.2/l);h=Math.min(h,e+100663296);var y=Math.min(i,tt(Math.max(e,h),65536)),k=Tt(y);if(k)return!0}return!1},ir={},Ot=()=>b,wr=()=>{if(!wr.strings){var e=(globalThis.navigator?.language??"C").replace("-","_")+".UTF-8",t={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:e,_:Ot()};for(var i in ir)ir[i]===void 0?delete t[i]:t[i]=ir[i];var l=[];for(var i in t)l.push(`${i}=${t[i]}`);wr.strings=l}return wr.strings},Ct=(e,t)=>{var i=0,l=0;for(var h of wr()){var y=t+i;ee[e+l>>2]=y,i+=mr(h,y,1/0)+1,l+=4}return 0},Pt=(e,t)=>{var i=wr();ee[e>>2]=i.length;var l=0;for(var h of i)l+=Rr(h)+1;return ee[t>>2]=l,0},Rt=0,Mt=()=>I||Rt>0,Ut=e=>{Z=e,Mt()||(o.onExit?.(e),L=!0),g(e,new gr(e))},xt=(e,t)=>{Z=e,Ut(e)},Lt=xt;function Nt(e){try{var t=N.getStreamFromFD(e);return s.close(t),0}catch(i){if(typeof s>"u"||i.name!=="ErrnoError")throw i;return i.errno}}var Ft=(e,t,i,l)=>{for(var h=0,y=0;y<i;y++){var k=ee[t>>2],S=ee[t+4>>2];t+=8;try{var U=s.read(e,ce,k,S,l)}catch(D){if(h>0&&D instanceof s.ErrnoError&&(D.errno==6||D.errno==6))break;throw D}if(U<0)return-1;if(h+=U,U<S)break;typeof l<"u"&&(l+=U)}return h};function dn(e,t,i,l){try{var h=N.getStreamFromFD(e),y=Ft(h,t,i);return ee[l>>2]=y,0}catch(k){if(typeof s>"u"||k.name!=="ErrnoError")throw k;return k.errno}}function hn(e,t,i,l){t=rt(t);try{if(isNaN(t))return 22;var h=N.getStreamFromFD(e);return s.llseek(h,t,i),me[l>>3]=BigInt(h.position),h.getdents&&!t&&i===0&&(h.getdents=null),0}catch(y){if(typeof s>"u"||y.name!=="ErrnoError")throw y;return y.errno}}var Dt=(e,t,i,l)=>{if(i==1)return s.write(e,ce,ee[t>>2],ee[t+4>>2],l);for(var h=0,y=0,k=t;y<i;y++,k+=8)h+=ee[k+4>>2];for(var S=new Uint8Array(h),U=0,y=0;y<i;y++,t+=8){var D=ee[t>>2],X=ee[t+4>>2];S.set(or.subarray(D,D+X),U),U+=X}return s.write(e,S,0,h,l)};function nt(e,t,i,l){try{var h=N.getStreamFromFD(e),y=Dt(h,t,i);return ee[l>>2]=y,0}catch(k){if(typeof s>"u"||k.name!=="ErrnoError")throw k;return k.errno}}var Er=e=>{var t=o["_"+e];return t},pn=(e,t)=>{ce.set(e,t)},Nr=e=>Ht(e),mn=e=>{var t=Rr(e)+1,i=Nr(t);return mr(e,i,t),i},It=(e,t,i,l,h)=>{var y={string:K=>{var fe=0;return K!=null&&K!==0&&(fe=mn(K)),fe},array:K=>{var fe=Nr(K.length);return pn(K,fe),fe}};function k(K){return t==="string"?Qr(K):t==="boolean"?!!K:K}var S=Er(e),U=[],D=0;if(l)for(var X=0;X<l.length;X++){var J=y[i[X]];J?(D||(D=Je()),U[X]=J(l[X])):U[X]=l[X]}var $=S(...U);function Y(K){return D&&Q(D),k(K)}return $=Y($),$},wn=(e,t,i,l)=>{var h=!i||i.every(k=>k==="number"||k==="boolean"),y=t!=="string";return y&&h&&!l?Er(e):(...k)=>It(e,t,i,k,l)},ot,at;function Bt(e,t="i8"){switch(t.endsWith("*")&&(t="*"),t){case"i1":return ce[e];case"i8":return ce[e];case"i16":return ar[e>>1];case"i32":return he[e>>2];case"i64":return me[e>>3];case"float":return ot[e>>2];case"double":return at[e>>3];case"*":return ee[e>>2];default:W(`invalid type for getValue: ${t}`)}}function jt(e,t,i="i8"){switch(i.endsWith("*")&&(i="*"),i){case"i1":ce[e]=t;break;case"i8":ce[e]=t;break;case"i16":ar[e>>1]=t;break;case"i32":he[e>>2]=t;break;case"i64":me[e>>3]=BigInt(t);break;case"float":ot[e>>2]=t;break;case"double":at[e>>3]=t;break;case"*":ee[e>>2]=t;break;default:W(`invalid type for setValue: ${i}`)}}var $t=(...e)=>s.createPath(...e),vn=(...e)=>s.unlink(...e),yn=(...e)=>s.createLazyFile(...e),zt=(...e)=>s.createDevice(...e);s.createPreloadedFile=bt,s.preloadFile=xr,s.staticInit();{o.noExitRuntime&&(I=o.noExitRuntime),o.print&&(j=o.print),o.printErr&&(R=o.printErr),o.arguments&&(m=o.arguments),o.thisProgram&&(b=o.thisProgram);var sr=o.preInit;if(sr)for(typeof sr=="function"&&(o.preInit=sr=[sr]);sr.length>0;)sr.shift()()}o.addRunDependency=Ye,o.removeRunDependency=Zr,o.ccall=It,o.cwrap=wn,o.setValue=jt,o.getValue=Bt,o.UTF8ToString=Qr,o.stringToUTF8=mr,o.lengthBytesUTF8=Rr,o.FS_preloadFile=xr,o.FS_unlink=vn,o.FS_createPath=$t,o.FS_createDevice=zt,o.FS=s,o.FS_createDataFile=se,o.FS_createLazyFile=yn;var _r,gn,Wt,bn,En,_n,kn,Fr,Ht,Gt,An,Tn,Dr;function Sn(e){_r=o._espeak_ListVoices=e.t,gn=o._espeak_TextToPhonemesWithTerminator=e.u,Wt=o._espeak_Initialize=e.v,bn=o._espeak_SetVoiceByName=e.w,En=o._espeak_Terminate=e.x,_n=o._malloc=e.y,kn=o._free=e.z,Fr=e.A,Ht=e.B,Gt=e.C,An=Dr=e.r,Tn=e.__indirect_function_table}var On={c:Lr,l:on,g:er,d:an,m:Jr,h:sn,n:et,o:kt,i:Et,p:St,j:Ct,k:Pt,q:Lt,a:Nt,e:dn,f:hn,b:nt};async function Cn(){ze(),Te&&await Kr();var e=o.setStatus;e&&(e("Running..."),await new Promise(t=>setTimeout(t,1)),setTimeout(e,1,"")),!L&&(oe(),o.onRuntimeInitialized?.(),Ve())}var rr;return rr=await be(),await Cn(),o}var La,Na=Ar(()=>{La=Us});function Fa(n){let o=n&1048575;return{terminator:xs.get(o)??"",isSentenceEnd:(o&524288)===524288}}var xs,Da=Ar(()=>{xs=new Map([[524328,"."],[532520,"?"],[536621,"!"],[266260,","],[262174,":"],[266270,";"]])});var Ia,Ba=Ar(()=>{Ia="0.2.0"});async function wo(n){if(n instanceof Blob)return new Uint8Array(await n.arrayBuffer());if(Wa){let{readFile:f}=await import("node:fs/promises");return new Uint8Array(await f(n))}let o=await fetch(n);if(!o.ok)throw new Error(`Failed to fetch ${n}: ${o.status} ${o.statusText}`);return new Uint8Array(await o.arrayBuffer())}async function mo(n){if(n&&typeof n=="object"&&!(n instanceof Blob))return n;let o=await wo(n);return JSON.parse(new TextDecoder().decode(o))}function Ds(n){if(typeof n=="string")return n;if(n instanceof Blob)return URL.createObjectURL(n);throw new Error('initialize: "wasm" source must be a URL/path string or a Blob')}function Is(n){let o=n.lastIndexOf("/");return o<=0?"/":n.slice(0,o)}function ja(n,o){for(let[f,{offset:u,length:d}]of Object.entries(n.files)){let v=`${za}/${f}`;ge.FS.mkdirTree(Is(v)),ge.FS.writeFile(v,o.subarray(u,u+d))}}async function Bs(){if(!Wa)return"";let{fileURLToPath:n}=await import("node:url");return n(new URL("../dist",self.location.href))}function $a(n){return{wasm:`${n}/wasm/espeak-ng.wasm`,manifest:`${n}/data/manifest.json`,data:`${n}/data/data.data`,ru:`${n}/data/ru.data`}}async function qa(n,o=!1){if(ge)return;let f;if(n&&typeof n=="object"){f=n;for(let b of["wasm","manifest","data"])if(!f[b])throw new Error(`initialize: dataDir object is missing required "${b}" source`);Pr=await mo(f.manifest)}else{let b=n||(await Bs()).replace(/\/+$/,"");f=$a(b);try{Pr=await mo(f.manifest)}catch{b=`https://cdn.jsdelivr.net/npm/espeak-phonemizer@${Ia}/dist`,f=$a(b),Pr=await mo(f.manifest)}}ge=await La({locateFile:()=>Ds(f.wasm)});let d=await wo(f.data);if(ja(Pr.data,d),o){if(!f.ru)throw new Error('initialize: includeRussian is true but no "ru" data source was provided');let b=await wo(f.ru);ja(Pr.ru,b),Va=!0}if(ge.cwrap("espeak_Initialize","number",["number","number","string","number"])(2,0,za,0)<0)throw new Error("Failed to initialize espeak-ng");Ha=ge.cwrap("espeak_SetVoiceByName","number",["string"]),Ga=ge.cwrap("espeak_TextToPhonemesWithTerminator","string",["number","number","number","number"])}function Ya(){if(!ge)throw new Error("espeak-ng is not initialized — call initialize(dataDir) first.")}async function Xa(n){if(Ya(),!Pr.voices.includes(n))throw new Error(`Unknown or unbundled voice: ${n}`);if(Pr.russianVoices.includes(n)&&!Va)throw new Error(`Voice "${n}" requires Russian data, which was not loaded — pass includeRussian: true to initialize().`);if(Ha(n)!==0)throw new Error(`Failed to set voice: ${n}`)}function Ka(n){Ya();let o=ge.lengthBytesUTF8(n)+1,f=ge._malloc(o);ge.stringToUTF8(n,f,o);let u=ge._malloc(4);ge.setValue(u,f,"i32");let d=ge._malloc(4),v=[];try{for(;ge.getValue(u,"i32")!==0;){let m=Ga(u,0,2,d),b=ge.getValue(d,"i32");v.push({phonemes:m??"",...Fa(b)})}}finally{ge._free(f),ge._free(u),ge._free(d)}return v}var za,Wa,ge,Pr,Ha,Ga,Va,Za=Ar(()=>{Na();Da();Ba();za="/espeak-ng-data",Wa=typeof globalThis.process?.versions?.node=="string"&&globalThis.process?.type!=="renderer",ge=null,Pr=null,Ha=null,Ga=null,Va=!1});var tn,Qa,vo,Ja=Ar(()=>{tn=[{url:"onnxruntime-web@1.21.0/dist/ort-wasm-simd-threaded.wasm",len:12666427,sha:"06b3f98e5aa2fffec1e3ac57a48bf1073828c6624e14d210750bc596c2e35d65"},{url:"espeak-phonemizer@0.2.0/dist/wasm/espeak-ng.wasm",len:305592,sha:"39a70d0b2c6ee8cd0af7f403ced3814a8f03a0c31f0a5a5ded58053c76386417"},{url:"espeak-phonemizer@0.2.0/dist/data/manifest.json",len:9015,sha:"5dd03066ffa09eab84a09f9e265f3bc6081c4563aebf834338f0dc87aebabee9"},{url:"espeak-phonemizer@0.2.0/dist/data/data.data",len:5634073,sha:"2523419ad84f0fe8ce96b253394ea9788bc1a1f86d5fb9ded31691afb005bb8a"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part0.bin",len:17825792,sha:"a5579cd072fe7b9744888494d19db7ac3b38a1ddf75321891dec17077f62853f"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part1.bin",len:17825792,sha:"a8b547ebb95c310e4a9f80d933e8f512a987e2f0af9dfee1ab9f2d3a8c53a07f"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part2.bin",len:17825792,sha:"a13c29cca7ae59d0ee25ec4feba5cd8fe0bbcd5ac13ce6889e1f18d80128da59"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part3.bin",len:17825792,sha:"7fe410ff7341ef8d2ab09cf2ed53abbfdc65dd803846eb48f90ba60e5fd7485b"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part4.bin",len:17825792,sha:"31e91976b4dd4c99a789356391eccc5bf78eb02393b8f194e9199807ff683585"},{url:"kokoro-q8-shards@1.0.0/kokoro-q8.part5.bin",len:3232156,sha:"897ad16a0b1ad0067852b3f67992b6cb874f96c4944ae688f45253db0d86d9df"}],Qa="YvM6vjYs4jxVuJC9/D9rPWr6Hr7dbj4+q5MCvpM7H76UXvC90aC4PU87Pb3CQ+29LlOdPat8mD2Y6UA+VBaJvtyGgL7vTSO8epnxPVrbAr5OegO+NNi3vTBE0b0oa+k9oty8PaSONLx//CC+TOIhPhxxxD0/h5U9unX+PYLCgL0B6wa+buYFPgqyxL2Hryc+WphlvfbEdL7bm+A9NPg1PlhIlLziYMI9mDu7vVaCSz7tAkq+k8eqvbxLuz1bpeg9nQMHPSwEoT1W8fg9KALLvV8pgj3A4DA+nJgWPTjVQz4hFys99moAvpgcX73/1AY9LdbFPXzM2L3osau9g2wEPojKlLsEKBG+8oIZPhEBKTyI4oI9oQcOvvrujz1j4bS8exucPdBU3Dtj1au9+uqSvbQP0r2ndDY+mS2dPWvAS7yedfA9or5UPWBWJr7sxy895HtmPe4uYT4ADBW9sBmpvTyYIL58AB2+kG0sPaNJ+L28OsS9BzcjPqE5Lb68H2O+rqb0PWi/4bzFonu9kjkmvbyYZr3DK0C+zi79PRNcEr4Yu549znaWPcZwvz0bdXs+IA9su7Qv1LyZ9Mc9JULePZZX1D1FMI29jgYKvV7jpDzvBWW+ASWLvkRiR7xQ5xm8vZcaPDH2wjwCBfe9kIsvvK53yL3YXKC9ERVcvdBmi76u5bi9ns3jPQiZpzyinf49yswJvmTTkz54aJc7TTRFPDBES75L8rO998pFvk301Lw8+PU9T4wUvZ0Hwr3AQ9W9YeApvcZ4CL0J/yE9qCTxvZw1/D1xFgK9urXEPTdN5z0w45S7TCgXvRCNsb14CXc9nbSXvUt5Wj71kC+94DEMvTUZybw2Qyk+PP1evpuCCj4Xqho+0TOFPWpYJD5VhZk9iI1UPSAuebsSzQ+97rSmPRwecb4paZ8917bFPO2B8b1erw29zgVSPlRW2j3kqCa+QwaKvdayEj08Zyc+8tEDvaqhPj4S76C+W8kTvrKOiD2wgCs8I+ovvr5fRT0QHgk+Rv4hPtro2T0z8p49CPNHPYQ/gr3Lcdi9YCrGvULzTb3Cfm89L8lcvjBNdr72vIC9kFzdu28n7j1EfVM9R4yMvfJIK7yQvH+7vJ4gPn+k6z2UPAE8LLcfPghVC73WT9e9mcwHvgP8vr1kWX6+LsOfPWuzqD3CrG89+BM5vhNi2r0AmRa8N8HZvXVsOL6f/wi+2LYFvloAaT4UuXo+Oq7tvdjUKb6YAHU+Ha+XvZrJ571BOha9ffU5vlrMTj4/gvm8xfKjvW7hHT6oNDA+4BkWOx/lab4jHoK+wiZavfRfdT7IuNm9jeeFvThmI77oNFA9iWNWvrQTXr784fM8JmaaPQ==",vo={";":1,":":2,",":3,".":4,"!":5,"?":6,"—":9,"…":10,'"':11,"(":12,")":13,"“":14,"”":15," ":16,"̃":17,ʣ:18,ʥ:19,ʦ:20,ʨ:21,"ᵝ":22,"ꭧ":23,A:24,I:25,O:31,Q:33,S:35,T:36,W:39,Y:41,"ᵊ":42,a:43,b:44,c:45,d:46,e:47,f:48,h:50,i:51,j:52,k:53,l:54,m:55,n:56,o:57,p:58,q:59,r:60,s:61,t:62,u:63,v:64,w:65,x:66,y:67,z:68,ɑ:69,ɐ:70,ɒ:71,æ:72,β:75,ɔ:76,ɕ:77,ç:78,ɖ:80,ð:81,ʤ:82,ə:83,ɚ:85,ɛ:86,ɜ:87,ɟ:90,ɡ:92,ɥ:99,ɨ:101,ɪ:102,ʝ:103,ɯ:110,ɰ:111,ŋ:112,ɳ:113,ɲ:114,ɴ:115,ø:116,ɸ:118,θ:119,œ:120,ɹ:123,ɾ:125,ɻ:126,ʁ:128,ɽ:129,ʂ:130,ʃ:131,ʈ:132,ʧ:133,ʊ:135,ʋ:136,ʌ:138,ɣ:139,ɤ:140,χ:142,ʎ:143,ʒ:147,ʔ:148,"ˈ":156,"ˌ":157,ː:158,ʰ:162,ʲ:164,"↓":169,"→":171,"↗":172,"↘":173,"ᵻ":177}});var tu=ns(()=>{xa();Za();Ja();var js={executionProviders:["wasm"],graphOptimizationLevel:"all",enableMemPattern:!0,enableCpuMemArena:!0,enableProfiling:!1},$s=new Float32Array(Uint8Array.from(atob(Qa),n=>n.charCodeAt(0)).buffer),zs=tn.reduce((n,o)=>n+o.len,0),ni="maria-neural-pt-v1",oi=n=>new URL("./weights/"+n.sha,location.href).href,Ge=n=>{throw Object.assign(new Error,{reason:n})},Ke=600,Gr=24e3,ht;function Ws(n){let f=Uint8Array.from("622c0a182f656e636f6465722f4761746865725f6f75747075745f3012100a0e0807120a0a0812066c656e677468".match(/../g),u=>parseInt(u,16));return n.copyWithin(92360946+f.length,92360946,92361116),n.set(f,92360946),n.set([131,162,133,44],25),n}async function ai(){try{return await caches.open(ni)}catch{Ge("storage")}}async function ei(n,o){if(o.byteLength!==n.len)return!1;let f=await crypto.subtle.digest("SHA-256",o);return Array.from(new Uint8Array(f),u=>u.toString(16).padStart(2,"0")).join("")===n.sha}async function Hs(n,o,f,u){let d=oi(o),v;try{v=await n.match(d)}catch{Ge("storage")}if(v){let b=await v.arrayBuffer();if(await ei(o,b))return u(o.len),new Uint8Array(b);await n.delete(d).catch(()=>{}),f&&Ge("integrity")}f&&Ge("missing");let m="network";for(let b of["https://cdn.jsdelivr.net/npm/","https://unpkg.com/"]){let g=new AbortController,A,T=()=>{clearTimeout(A),A=setTimeout(()=>g.abort(),35e3)};T();let O;try{let _=await fetch(b+o.url,{mode:"cors",credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",signal:g.signal});if(!_.ok||!_.body)continue;let P=_.body.getReader(),x=new Uint8Array(o.len),j=0;for(;;){let R=await P.read();if(R.done)break;if(T(),R.value.length>x.length-j){g.abort(),m="integrity";break}x.set(R.value,j),u(j+=R.value.length)}if(j!==o.len||g.signal.aborted||!await ei(o,x)){m="integrity";continue}O=x}catch{continue}finally{clearTimeout(A)}try{await n.put(d,new Response(O,{headers:{"Content-Type":"application/octet-stream"}}))}catch{Ge("storage")}return O}Ge(m)}async function Gs(n,o){(!globalThis.crypto?.subtle||!globalThis.WebAssembly||!globalThis.BigInt64Array)&&Ge("unsupported");let f=await ai(),u=-1,d=0,v=async g=>{let A=tn[g],T=await Hs(f,A,o,O=>{let _=Math.floor((d+O)*99/zs);!o&&_>u&&(u=_,postMessage({id:n,phase:"download",progress:_/100}))});return d+=A.len,T};ue.wasm.numThreads=1,ue.wasm.proxy=!1,ue.logLevel="error",ue.wasm.wasmBinary=await v(0),await qa({wasm:new Blob([await v(1)],{type:"application/wasm"}),manifest:new Blob([await v(2)]),data:new Blob([await v(3)])}),await Xa("pt-br");let m=new Uint8Array(92361162),b=0;for(let g=4;g<10;g++){let A=await v(g);m.set(A,b),b+=A.length}ht=await rn.create(Ws(m),js),ue.wasm.wasmBinary=void 0,o||postMessage({id:n,phase:"download",progress:1})}function Vs(n){return n.normalize("NFC").replace(/[\n\r]+/g,", ").replace(/[\x00-\x1f\x7f\[\]<>*_]+/g," ").replace(/([.?!,;:])\s*,/g,"$1").replace(/^,\s*/,"").replace(/\bmauricio\b/gi,"Maurício").replace(/\bMaria 7 Saias\b/gi,"Maria Sete Saias").replace(/\b([01]?\d|2[0-3])(?:h([0-5]\d)?|:([0-5]\d))\b/gi,(o,f,u,d)=>{let v=Number(f),m=Number(u||d||0);return(["meia-noite","uma hora","duas horas"][v]||(v===12?"meio-dia":v+" horas"))+(m===30&&v>0&&v!==12?" e meia":m?" e "+m+(m===1?" minuto":" minutos"):"")}).replace(/\s+/g," ").trim()}var ri={"ˈeu":"ew",sow:"sˈow","sˈaiɐs":"sˈajɐs","sˈaiɐz":"sˈajɐz",suɐ:"sˈuɐ",suɐz:"sˈuɐz",pɔsu:"pˈɔsu",pɔsw:"pˈɔsu",tʃj:"tʃi",mj:"mi",sj:"si","oɾɡɐnizˈaɾ":"oɾɡanizˈaɾ",seu:"sew",seus:"sews",seuz:"sewz",meu:"mew",meus:"mews",meuz:"mewz",ein:"ẽj",eim:"ẽj","ˈautɐ":"ˈawtɐ","ˈautu":"ˈawtu",nɐ̃ũ:"nˈɐ̃w",tein:"tˈẽj","bˈeim":"bˈẽj",paɾɐ:"pɐɾɐ","ˈoitu":"ˈojtu","ˈoitw":"ˈojtu","nˈoitʃi":"nˈojtʃi","ʒemˈejw":"ʒi mˈejw","ˈoʒj":"ˈoʒi","lẽmbɾˈetʃj":"lẽmbɾˈetʃi",aːz:"az",aːs:"as","ouvˈĩdu":"owvˈĩdu","sˈauvu":"sˈawvu","sauvˈaɾ":"sawvˈaɾ","tˈɔkj":"tˈɔki","xesebˈeɾ":"hesebˈeɾ","adʒisiˈonj":"adʒisjˈoni",au:"aw","auɡˈumɐ":"awɡˈumɐ","kˈoizɐ":"kˈojzɐ","bˈõn":"bˈõ",temus:"tˈemus",esi:"ˈesi",ou:"ow","pasˈou":"pasˈow","dˈevw":"dˈevu","mˈeiɐ":"mˈejɐ","lˈɛvj":"lˈɛvi","lˈivɾw":"lˈivɾu","sˈabɐdw":"sˈabɐdu","kõnfˈiɾmj":"kõfˈiɾmi","kõfˈiɾmj":"kõfˈiɾmi","pɾimˈeiɾɐ":"pɾimˈejɾɐ","pɾimˈeiɾu":"pɾimˈejɾu","konˈɛktʃj":"konˈɛktʃi",kwɐ̃du:"kwˈɐ̃du","pɾˈɔsimw":"pɾˈɔsimu",esta:"estˈa","ɐmɐ̃ɲˈɐ̃":"amɐ̃ɲˈɐ̃"};function qs(n){let o=n.replace(/\([a-z-]+\)/gi,"").replace(/mˌaʊɾˈisjʊ/g,"mawɾˈisju").replace(/ʊ/g,"u").replace(/ɪ/g,"i").replace(/[ʲˌ]/g,"").replace(/([ɐeiou])̃[nŋ](?=[tdkgɡʃʒszfv])/gu,"$1̃").replace(/kõmpɾom/g,"kõpɾom").replace(/aʒei(ns|nz)/g,(f,u)=>"aʒẽj"+u[1]).split(/\s+/).map(f=>Object.hasOwn(ri,f)?ri[f]:f).join(" ");return Array.from(o,f=>Object.hasOwn(vo,f)?f:"").join("").trim()}function Ys(n){let o=[];for(let{phonemes:v,terminator:m}of Ka(Vs(n))){let b=qs(v);b&&o.push(b+(/^[.,?!:;]$/.test(m)?m:""))}let f=[],u=o.join(" "),d=108;for(;u.length>d;){let v=f.length?d:76,m=u.slice(0,v+1),b=0;for(let g of[/[.!?] /g,/[,;:] /g,/ /g]){let T=Array.from(m.matchAll(g)).at(-1)?.index;if(T>=25&&T<v&&u.length-T>10){b=T+1;break}}b||(b=u.lastIndexOf(" ",Math.min(d,u.length-10))),b<=0&&(b=d),f.push(u.slice(0,b).trim()),u=u.slice(b).trim()}return u&&f.push(u),(!f.length||f.length>150)&&Ge("text"),f}var yo={};for(let[n,o]of Object.entries({a:"aɑæɐ",e:"eɛə",i:"ijyɪ",o:"oɔ",u:"uwʊ",m:"mpb",f:"fv",s:"sz",x:"ʃʒ",t:"tdnlɲʎ",k:"kɡgŋ",r:"rɾxʁh"}))for(let f of o)yo[f]=n;function Xs(n){let o=new Float32Array(n);function f(R,M,L,Z,re){let ve=0,xe=0,Ce=0,Ze=0;for(let le=0;le<o.length;le++){let ze=o[le],oe=R*ze+M*ve+L*xe-Z*Ce-re*Ze;o[le]=oe,xe=ve,ve=ze,Ze=Ce,Ce=oe}}let u=Math.tan(Math.PI*1681.97445/Gr),d=.70717524,v=1+u/d+u*u,m=10**(3.99984/20),b=m**.49966677;f((m+b*u/d+u*u)/v,2*(u*u-m)/v,(m-b*u/d+u*u)/v,2*(u*u-1)/v,(1-u/d+u*u)/v);let g=Math.tan(Math.PI*38.13547/Gr),A=g/.50032704,T=1+A+g*g;f(1,-2,1,2*(g*g-1)/T,(1-A+g*g)/T);let O=[],_=Gr/10;for(let R=0;!R||R+_*4<=o.length;R+=_){let M=0;for(let L=R;L<Math.min(R+_*4,o.length);L++)M+=o[L]**2;M>117e-9*_*4&&O.push(M/(_*4))}O.length||Ge("synthesis");let P=R=>R.reduce((M,L)=>M+L)/R.length,x=P(O)*.1,j=Math.sqrt(10**((-17.65+.691)/10)/P(O.filter(R=>R>=x)));return Math.min(5,j)}function Ks(n){let o=Xs(n),f=new Float32Array(n.length),u=1;for(let v=n.length-1;v>=0;v--)u=Math.min(1,u+1/96,.818/Math.abs(n[v]*o)),f[v]=u;let d=new Int16Array(n.length);u=1;for(let v=0;v<d.length;v++){u=Math.min(f[v],u+1/1560);let m=Math.min(1,v/120,(d.length-1-v)/120);d[v]=Math.round(32767*n[v]*o*u*m)}return d}function Zs(n,o,f,u,d,v,m,b,g){let A=Math.max(...d)*.01,T=new Map;for(let[_,P]of u){let x=-1;for(let L=0;L<=6&&x<0;L++)for(let Z of[_-L,_+L])if(Z>v&&Z<m&&d[Z]<A){x=Z;break}if(x<0)continue;let j=x,R=x+1;for(;j>v&&d[j-1]<A;)j--;for(;R<m&&d[R]<A;)R++;if(R>=m||P<=R-j)continue;let M=Math.floor((j+R)/2)-v;T.set(M,Math.max(T.get(M)||0,P-R+j))}b&&/[.?!]$/.test(g)&&T.set(m-v,5);let O=o;for(let[_,P]of Array.from(T).sort((x,j)=>j[0]-x[0])){let x=new Float32Array(n.length+P*Ke);x.set(n.subarray(0,_*Ke)),x.set(n.subarray(_*Ke),(_+P)*Ke),n=x,f.splice(_,0,...Array(P).fill(0)),O=O.slice(0,_)+" ".repeat(P)+O.slice(_)}return{audio:Ks(n),lips:O,levels:f}}function Qs(n,o,f,u){let d=[],v=Math.floor(n.length/Ke),m=" ".repeat(Number(f[0]));for(let _=0;_<o.length;_++){let P=o[_],x=yo[P]||("ˌˈ".includes(P)?yo[o[_+1]]:"̃ː".includes(P)?m.at(-1):" ")||" ";m+=x.repeat(Number(f[_+1])),_<o.length-1&&/[.?!,;:]/.test(P)&&d.push([m.length,/[.?!]/.test(P)?10:5])}m=m.padEnd(v," ");let b=[];for(let _=0;_<v*Ke;_+=Ke){let P=0;for(let x=_;x<_+Ke;x++)P+=n[x]*n[x];b.push(Math.sqrt(P/Ke))}let g=0,A=v;for(;g<v&&b[g]<.003;)g++;for(;A>g&&b[A-1]<.003;)A--;g===A&&Ge("synthesis"),g=Math.max(0,g-2),A=Math.min(v,A+3);let T=b.slice(g,A).map(_=>Math.max(0,Math.min(100,Math.round((Math.log10(Math.max(.001,_))+2.7)*50)))),O="";for(let _=g;_<A;_++){let P=m[_+3]||" ";if(P===" "&&b[_]>.018){for(let x of[2,4,1,5])if(m[_+x]&&m[_+x]!==" "){P=m[_+x];break}}O+=b[_]<.003&&P!=="m"&&P!=="f"?" ":P}return Zs(n.subarray(g*Ke,A*Ke),O,T,d,b,g,A,u,o)}function Js(n,o){let f=new ArrayBuffer(44+o*2),u=new DataView(f);for(let[m,b]of[[0,"RIFF"],[8,"WAVEfmt "],[36,"data"]])for(let g=0;g<b.length;g++)u.setUint8(m+g,b.charCodeAt(g));for(let[m,b]of[[4,f.byteLength-8],[16,16],[24,Gr],[28,Gr*2],[40,f.byteLength-44]])u.setUint32(m,b,!0);for(let[m,b]of[[20,1],[22,1],[32,2],[34,16]])u.setUint16(m,b,!0);let d=new Int16Array(f,44),v=0;for(let{audio:m}of n)d.set(m,v),v+=m.length;return f}async function eu(n,o,f){let u=Ys(o),d=[],v=0;for(let m=0;m<u.length;m++){postMessage({id:n,phase:"synthesis",progress:m/u.length});let b=u[m],g=Array.from(b,_=>vo[_]),A=m<u.length-1,T=await ht.run({input_ids:new Ue("int64",BigInt64Array.from([0,...g,0],BigInt),[1,g.length+2]),style:new Ue("float32",$s,[1,256]),speed:new Ue("float32",Float32Array.of(.96),[1])}),O;try{O=Qs(T.waveform.data,b,T["/encoder/Gather_output_0"].data,A)}finally{for(let _ of Object.values(T))_.dispose()}if(d.push(O),v+=O.audio.length,v>Gr*660&&Ge("text"),f||!A){let _=Js(d,v),P=[d.map(x=>x.lips).join(""),d.flatMap(x=>x.levels)];postMessage(A?{id:n,wave:_,track:P,more:!0}:{id:n,wave:_,track:P},[_]),v=0,d.length=0}}}async function ru({id:n,text:o,offline:f,prepare:u,status:d,clear:v,stream:m}){let b="unsupported";try{if(d){let g=await ai(),A=new Set((await g.keys()).map(T=>T.url));postMessage({id:n,cached:tn.every(T=>A.has(oi(T)))});return}if(v){await ht?.release(),ht=void 0,await caches.delete(ni),postMessage({id:n,cleared:!0});return}if(!u&&(typeof o!="string"||o.length>4e3||!o.trim())&&Ge("text"),ht||await Gs(n,!u||f===!0),u){postMessage({id:n,ready:!0});return}b="synthesis",await eu(n,o,m===!0)}catch(g){postMessage({id:n,error:g?.reason||b})}}var ti=Promise.resolve();self.onmessage=({data:n})=>{ti=ti.then(()=>ru(n))}});tu();})();
