import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useApp } from '@/contexts/AppContext';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

export default function ExcluirConta() {
  const { signOut, demo } = useApp();
  const [excluindo, setExcluindo] = useState(false);

  async function excluir() {
    setExcluindo(true);
    const { data: loginApagado, error } = await supabase.rpc('nadgol_excluir_minha_conta');
    setExcluindo(false);
    if (error) {
      toast.error(error.message.includes('ULTIMO_ADMIN')
        ? 'Você é o único administrador da escola. Cadastre outro antes de excluir sua conta.'
        : 'Não foi possível excluir a conta. Tente de novo.');
      return;
    }
    toast.success(loginApagado ? 'Conta excluída.' : 'Dados da Nadgol excluídos. Seu login continua porque é usado em outro serviço.');
    await signOut();
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger disabled={excluindo || demo} className="rounded-md border border-[#CC1A1A]/50 px-4 py-2.5 text-sm font-semibold text-[#ff6b61] disabled:opacity-50">
        {excluindo ? 'Excluindo…' : 'Excluir minha conta'}
      </AlertDialogTrigger>
      <AlertDialogContent className="max-w-sm border-[#2A2A2A] bg-[#111] text-white">
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir sua conta?</AlertDialogTitle>
          <AlertDialogDescription className="text-[#bbb]">
            Seu acesso, seu perfil e suas mensagens no chat serão apagados. O cadastro do aluno continua com a escola. Não dá para desfazer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="grid grid-cols-2 gap-2">
          <AlertDialogCancel className="mt-0 border-[#2A2A2A] bg-transparent text-white hover:bg-[#1A1A1A] hover:text-white">Cancelar</AlertDialogCancel>
          <AlertDialogAction className="bg-[#CC1A1A] text-white hover:bg-[#a81515]" onClick={() => void excluir()}>Excluir</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
