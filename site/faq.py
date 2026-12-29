Q=[("What is a rule?","An instruction your coin follows, like \u201cwhen the price drops 20%, buy the coin\u201d. You can have up to five. They can buy the coin, burn coins or pay the people holding it."),
("Where does the money come from?","Trading. Every trade on pump.fun pays a small creator fee. That fee goes to your coin's chain, and only your rules can spend it."),
("Do I have to do anything after launch?","No. It collects the fees, checks the price and runs your rules by itself. Each rule runs at most once an hour and spends up to 0.5 SOL at a time."),
("Can the rules be changed later?","No, not even by you. They're locked in at launch, so buyers can see what they're getting."),
("How do holders get paid?","In the coin, straight to their wallets. The more you hold, the bigger your share. The biggest 400 holders are paid each time, and you need to have held for ten minutes."),
("Can I keep the fees instead?","Yes. When you launch, you can have the trading fees paid to you, or shared between everyone holding. Those coins don't have rules."),
("What does a launch cost?","About 0.02 SOL, plus your first buy."),
("Do I have to trust Lucid?","For some of it. The chains and their wallets run on Lucid's server, so you're trusting it to follow the rules. You can check every block yourself, and every buy, burn and payout has a receipt on Solana."),
("What happens when a coin graduates?","Its rules can't buy any more, and new fees can't be collected for now. Saved coins can still be burned or paid out.")]
T=[("The rules",(0,3,8)),("Launching",(6,2,5)),("The money",(1,4,7))]
html=''.join('<div><h3>'+t+'</h3><dl>'+''.join(f'<dt>{Q[i][0]}</dt><dd>{Q[i][1]}</dd>' for i in n)+'</dl></div>' for t,n in T)
