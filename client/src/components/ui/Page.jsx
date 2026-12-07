/**
 * Standard page wrapper (title, spacing, max width, bottom padding for the mobile nav).
 */
export const Page=({t,sub,Ic,children,w='max-w-6xl'})=><div className="px-4 md:px-12 pt-8 md:pt-28 pb-32"><div className={'mx-auto '+w}><div className="mb-8 animate-[fadeUp_.5s_ease]"><h1 className="flex items-center min-w-0 gap-3 break-words text-3xl md:text-5xl font-extrabold tracking-tight">{Ic&&<Ic size={34} className="text-brand"/>}{t}</h1>{sub&&<p className="mt-2 text-mut">{sub}</p>}</div>{children}</div></div>;
